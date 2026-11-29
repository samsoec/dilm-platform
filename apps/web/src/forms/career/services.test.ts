import { describe, expect, it, vi } from "vitest";

import { CAREER_APPLY_PATH } from "@dilm/shared-types";

import { CareerRejectedError, CareerUploadExpiredError } from "./machine";
import { REQUEST_TIMEOUT_MS, careerServices } from "./services";

class FakeUpload {
  status = 200;
  timeout = 0;
  method = "";
  url = "";
  headers: Record<string, string> = {};
  sent: unknown;
  upload: { onprogress?: (event: object) => void } = {};
  onload?: () => void;
  onerror?: () => void;
  ontimeout?: () => void;
  onabort?: () => void;
  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }
  setRequestHeader(name: string, value: string) {
    this.headers[name] = value;
  }
  send(body: unknown) {
    this.sent = body;
  }
  abort() {
    this.onabort?.();
  }
}

function uploading() {
  const fake = new FakeUpload();
  const controller = new AbortController();
  const progress = vi.fn();
  const file = new Blob(["pdf"]);
  const done = careerServices({
    newUpload: () => fake as unknown as XMLHttpRequest,
  }).upload(
    {
      file,
      ticket: {
        submissionId: "id",
        token: "token",
        url: "https://bucket.invalid/signed",
        headers: { "content-type": "application/pdf" },
      },
    },
    controller.signal,
    progress,
  );
  return { fake, controller, progress, file, done };
}

describe("career upload", () => {
  it("puts the file on the signed URL and reports progress", async () => {
    const { fake, progress, file, done } = uploading();
    fake.upload.onprogress!({
      lengthComputable: true,
      loaded: 1,
      total: 4,
    });
    fake.onload!();
    await done;
    expect([fake.method, fake.url]).toEqual([
      "PUT",
      "https://bucket.invalid/signed",
    ]);
    expect(fake.headers).toEqual({ "content-type": "application/pdf" });
    expect(fake.sent).toBe(file);
    expect(progress).toHaveBeenCalledWith(25);
  });

  it("rejects on a refused upload and on cancel", async () => {
    const refused = uploading();
    refused.fake.status = 403;
    refused.fake.onload!();
    await expect(refused.done).rejects.toThrow("403");
    const cancelled = uploading();
    cancelled.controller.abort();
    await expect(cancelled.done).rejects.toThrow("cancelled");
  });
});

describe("career requests", () => {
  const signal = new AbortController().signal;
  const answering = (status: number, body: unknown) => {
    const fetcher = vi.fn(async () => Response.json(body, { status }));
    return { fetcher, services: careerServices({ fetcher }) };
  };

  it("posts to the public form path", async () => {
    const { fetcher, services } = answering(200, { status: "received" });
    await services.enqueue({} as never, signal);
    expect(fetcher).toHaveBeenCalledWith(
      CAREER_APPLY_PATH,
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("gives up on a request that never answers", async () => {
    vi.useFakeTimers();
    const hanging: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init!.signal!.addEventListener("abort", () =>
          reject(new Error("aborted")),
        );
      });
    const done = expect(
      careerServices({ fetcher: hanging }).enqueue({} as never, signal),
    ).rejects.toThrow("aborted");
    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS);
    await done;
    vi.useRealTimers();
  });

  it("tells an expired upload apart", async () => {
    await expect(
      answering(409, { status: "expired" }).services.enqueue(
        {} as never,
        signal,
      ),
    ).rejects.toBeInstanceOf(CareerUploadExpiredError);
  });

  it("turns a rejection into field problems and other errors into failures", async () => {
    await expect(
      answering(400, {
        status: "invalid",
        problems: { email: "invalidEmail" },
      }).services.presign({} as never, signal),
    ).rejects.toBeInstanceOf(CareerRejectedError);
    await expect(
      answering(503, { status: "error" }).services.enqueue({} as never, signal),
    ).rejects.toThrow("503");
  });
});
