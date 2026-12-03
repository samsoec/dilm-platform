import { describe, expect, it, vi } from "vitest";
import { createActor, waitFor } from "xstate";

import {
  CareerRejectedError,
  CareerUploadExpiredError,
  createCareerMachine,
  type CareerForm,
  type CareerServices,
} from "./machine";

const ticket = {
  submissionId: "0b6a3c1e-8f0a-4c52-9d55-1f2c9f6f7a10",
  token: "token-1",
  url: "https://bucket.invalid/signed",
  headers: { "content-type": "application/pdf" },
};

const form: CareerForm = {
  fields: {
    applicantName: "Sari Wijaya",
    email: "sari@example.test",
    phone: "081234567890",
    coverLetter: "I would like to apply.",
  },
  jobId: 42,
  locale: "en",
  consent: true,
  policyVersion: "2026-03",
  file: Object.assign(new Blob(["pdf"], { type: "application/pdf" }), {
    name: "cv.pdf",
  }),
};

function services() {
  return {
    presign: vi.fn<CareerServices["presign"]>(async () => ({
      status: "upload",
      upload: ticket,
    })),
    upload: vi.fn<CareerServices["upload"]>(async () => {}),
    enqueue: vi.fn<CareerServices["enqueue"]>(async () => {}),
  };
}

function start(s: CareerServices) {
  return createActor(createCareerMachine(s)).start();
}

const never = () => new Promise<never>(() => {});

describe("career application machine", () => {
  it("goes from validate to received", async () => {
    const s = services();
    const actor = start(s);
    const seen: string[] = [];
    actor.subscribe((snapshot) => seen.push(String(snapshot.value)));
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.matches("received"));
    expect([...new Set(seen)]).toEqual([
      "presigning",
      "uploading",
      "enqueuing",
      "received",
    ]);
    expect(s.presign.mock.calls[0]![0].file).toEqual({
      contentType: "application/pdf",
      size: 3,
    });
    expect(s.upload.mock.calls[0]![0]).toEqual({ ticket, file: form.file });
    expect(s.enqueue.mock.calls[0]![0]).toMatchObject({
      submissionId: ticket.submissionId,
      token: "token-1",
      jobId: 42,
      locale: "en",
      contentType: "application/pdf",
      consent: true,
      policyVersion: "2026-03",
    });
    expect(s.enqueue.mock.calls[0]![0]).not.toHaveProperty("file");
  });

  it("stays idle with problems and calls nothing on an invalid form", () => {
    const s = services();
    const actor = start(s);
    actor.send({
      type: "SUBMIT",
      form: { ...form, consent: false, file: undefined },
    });
    expect(actor.getSnapshot().value).toBe("idle");
    expect(actor.getSnapshot().context.problems).toEqual({
      consent: "consentRequired",
      file: "required",
    });
    expect(s.presign).not.toHaveBeenCalled();
  });

  it("finishes without uploading when presign answers received", async () => {
    const s = services();
    s.presign.mockResolvedValue({ status: "received" });
    const actor = start(s);
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.matches("received"));
    expect(s.upload).not.toHaveBeenCalled();
    expect(s.enqueue).not.toHaveBeenCalled();
  });

  it("reports upload progress", async () => {
    const s = services();
    s.upload.mockImplementation((_job, _signal, onProgress) => {
      onProgress(41.6);
      return never();
    });
    const actor = start(s);
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.context.progress === 42);
    expect(actor.getSnapshot().value).toBe("uploading");
  });

  it.each(["presign", "upload"] as const)(
    "retries from a fresh presign after a %s failure",
    async (step) => {
      const s = services();
      s[step].mockRejectedValueOnce(new Error("down"));
      const actor = start(s);
      actor.send({ type: "SUBMIT", form });
      await waitFor(actor, (snapshot) => snapshot.matches("failed"));
      expect(actor.getSnapshot().context.failedStep).toBe(step);
      actor.send({ type: "RETRY" });
      await waitFor(actor, (snapshot) => snapshot.matches("received"));
      expect(s.presign).toHaveBeenCalledTimes(2);
      expect(s.enqueue).toHaveBeenCalledTimes(1);
    },
  );

  it("retries only the enqueue, with the same submission", async () => {
    const s = services();
    s.enqueue.mockRejectedValueOnce(new Error("down"));
    const actor = start(s);
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.matches("failed"));
    expect(actor.getSnapshot().context.failedStep).toBe("enqueue");
    actor.send({ type: "RETRY" });
    await waitFor(actor, (snapshot) => snapshot.matches("received"));
    expect(s.presign).toHaveBeenCalledTimes(1);
    expect(s.upload).toHaveBeenCalledTimes(1);
    expect(s.enqueue.mock.calls[1]![0]).toEqual(s.enqueue.mock.calls[0]![0]);
  });

  const renewing = () => {
    const s = services();
    s.presign
      .mockResolvedValueOnce({ status: "upload", upload: ticket })
      .mockResolvedValue({
        status: "upload",
        upload: { ...ticket, submissionId: "second", token: "token-2" },
      });
    return s;
  };

  it("uploads again on its own when the token has expired", async () => {
    const s = renewing();
    s.enqueue.mockRejectedValueOnce(new CareerUploadExpiredError());
    const actor = start(s);
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.matches("received"));
    expect(s.presign).toHaveBeenCalledTimes(2);
    expect(s.upload).toHaveBeenCalledTimes(2);
    expect(s.enqueue.mock.calls[1]![0]).toMatchObject({
      submissionId: "second",
      token: "token-2",
    });
  });

  it("renews a token that expired while the visitor waited to retry", async () => {
    const s = renewing();
    s.enqueue
      .mockRejectedValueOnce(new Error("down"))
      .mockRejectedValueOnce(new CareerUploadExpiredError());
    const actor = start(s);
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.matches("failed"));
    actor.send({ type: "RETRY" });
    await waitFor(actor, (snapshot) => snapshot.matches("received"));
    expect(s.presign).toHaveBeenCalledTimes(2);
    expect(s.enqueue).toHaveBeenCalledTimes(3);
    expect(s.enqueue.mock.calls[2]![0].token).toBe("token-2");
  });

  it("stops after one renewal, and a retry allows one more", async () => {
    const s = services();
    s.enqueue.mockRejectedValue(new CareerUploadExpiredError());
    const actor = start(s);
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.matches("failed"));
    expect(actor.getSnapshot().context.failedStep).toBe("presign");
    expect(s.enqueue).toHaveBeenCalledTimes(2);
    actor.send({ type: "RETRY" });
    await waitFor(actor, (snapshot) => snapshot.matches("failed"));
    expect(s.enqueue).toHaveBeenCalledTimes(4);
    expect(s.presign).toHaveBeenCalledTimes(4);
  });

  it.each(["presign", "upload"] as const)(
    "aborts the %s request on cancel and returns to idle",
    async (step) => {
      const s = services();
      let signal: AbortSignal | undefined;
      if (step === "presign") {
        s.presign.mockImplementation((_request, given) => {
          signal = given;
          return never();
        });
      } else {
        s.upload.mockImplementation((_job, given) => {
          signal = given;
          return never();
        });
      }
      const actor = start(s);
      actor.send({ type: "SUBMIT", form });
      await vi.waitFor(() => expect(signal).toBeDefined());
      actor.send({ type: "CANCEL" });
      expect(actor.getSnapshot().value).toBe("idle");
      expect(actor.getSnapshot().context.form).toBeUndefined();
      expect(signal!.aborted).toBe(true);
      expect(s.enqueue).not.toHaveBeenCalled();
    },
  );

  it("cannot be cancelled once the application is being queued", async () => {
    const s = services();
    s.enqueue.mockImplementation(never);
    const actor = start(s);
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.matches("enqueuing"));
    actor.send({ type: "CANCEL" });
    expect(actor.getSnapshot().value).toBe("enqueuing");
  });

  it("shows the server's problems on the form", async () => {
    const s = services();
    s.presign.mockRejectedValue(
      new CareerRejectedError({ email: "invalidEmail" }),
    );
    const actor = start(s);
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.matches("idle"));
    expect(actor.getSnapshot().context.problems).toEqual({
      email: "invalidEmail",
    });
  });

  it("can be cancelled from failure and reset after success", async () => {
    const s = services();
    s.presign.mockRejectedValueOnce(new Error("down"));
    const actor = start(s);
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.matches("failed"));
    actor.send({ type: "CANCEL" });
    expect(actor.getSnapshot().value).toBe("idle");
    actor.send({ type: "SUBMIT", form });
    await waitFor(actor, (snapshot) => snapshot.matches("received"));
    expect(actor.getSnapshot().context.form).toBeUndefined();
    actor.send({ type: "RESET" });
    expect(actor.getSnapshot().value).toBe("idle");
  });
});
