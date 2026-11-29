import { describe, expect, it, vi } from "vitest";

import {
  CAREER_APPLY_PATH,
  CV_UPLOAD_MAX_BYTES,
  parseQueueMessage,
} from "@dilm/shared-types";

import { parseAliases, resolveTenant } from "../../tenant/resolveTenant";
import {
  FORM_BODY_LIMIT_BYTES,
  handleApply,
  handlePresign,
  type ApplyDeps,
} from "./handle";

const ID = "0b6a3c1e-8f0a-4c52-9d55-1f2c9f6f7a10";
const HOST = "indoacid.localhost:3001";

const application = {
  fields: {
    applicantName: "  Sari Wijaya ",
    email: "sari@example.test",
    phone: "+62 812 3456 7890",
    position: "Process Engineer",
  },
  consent: true,
  policyVersion: "2026-03",
};
const presignBody = {
  ...application,
  file: { contentType: "application/pdf", size: 1234 },
};
const applyBody = {
  ...application,
  submissionId: ID,
  contentType: "application/pdf",
};

function request(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(`http://internal.invalid${CAREER_APPLY_PATH}`, {
    method: "POST",
    headers: { host: HOST, "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function deps() {
  return {
    tenant: (host: string | null) => resolveTenant(host, parseAliases("")),
    newId: () => ID,
    presign: vi.fn(async () => "https://bucket.invalid/signed"),
    send: vi.fn<ApplyDeps["send"]>(async () => {}),
    logError: vi.fn(),
  };
}

describe("handlePresign", () => {
  it("signs a key under the CV prefix of the host's tenant", async () => {
    const d = deps();
    const response = await handlePresign(
      request({ ...presignBody, tenant: "likutelaga" }),
      d,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(d.presign).toHaveBeenCalledWith({
      key: `cv/indoacid/${ID}.pdf`,
      contentType: "application/pdf",
      size: 1234,
    });
    expect(await response.json()).toEqual({
      status: "upload",
      upload: {
        submissionId: ID,
        url: "https://bucket.invalid/signed",
        headers: { "content-type": "application/pdf" },
      },
    });
  });

  it.each([
    ["consent", { consent: false }, { consent: "consentRequired" }],
    ["string consent", { consent: "true" }, { consent: "consentRequired" }],
    ["policy version", { policyVersion: " " }, { policyVersion: "required" }],
    [
      "file type",
      { file: { contentType: "image/png", size: 10 } },
      { file: "fileTypeNotAllowed" },
    ],
    [
      "file size",
      {
        file: {
          contentType: "application/pdf",
          size: CV_UPLOAD_MAX_BYTES + 1,
        },
      },
      { file: "fileTooLarge" },
    ],
    ["missing file", { file: undefined }, { file: "required" }],
  ])("refuses a bad %s and signs nothing", async (_name, change, problems) => {
    const d = deps();
    const response = await handlePresign(
      request({ ...presignBody, ...change }),
      d,
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ status: "invalid", problems });
    expect(d.presign).not.toHaveBeenCalled();
  });

  it("answers a filled honeypot with success and signs nothing", async () => {
    const d = deps();
    const response = await handlePresign(
      request({ homepage: "https://spam.invalid" }),
      d,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "received" });
    expect(d.presign).not.toHaveBeenCalled();
  });
});

describe("handleApply", () => {
  it("queues the message the CV consumer accepts", async () => {
    const d = deps();
    const response = await handleApply(
      request({
        ...applyBody,
        tenant: "likutelaga",
        resumeFileKey: "cv/likutelaga/other.pdf",
      }),
      d,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "received" });
    const message = d.send.mock.calls[0]![0];
    expect(message).toEqual({
      kind: "cv",
      submissionId: ID,
      tenant: "indoacid",
      fields: { ...application.fields, applicantName: "Sari Wijaya" },
      resumeFileKey: `cv/indoacid/${ID}.pdf`,
      consent: { policyVersion: "2026-03" },
    });
    expect(parseQueueMessage(JSON.stringify(message))).toEqual(message);
  });

  it("refuses missing consent, bad fields, ids and types", async () => {
    for (const change of [
      { consent: false },
      { fields: { ...application.fields, email: "nope" } },
      { fields: { ...application.fields, phone: "call me" } },
      { submissionId: "../../etc" },
      { contentType: "text/html" },
    ]) {
      const d = deps();
      const response = await handleApply(
        request({ ...applyBody, ...change }),
        d,
      );
      expect(response.status).toBe(400);
      expect(d.send).not.toHaveBeenCalled();
    }
  });

  it("answers a filled honeypot with success and queues nothing", async () => {
    const d = deps();
    const response = await handleApply(
      request({ ...applyBody, homepage: "x" }),
      d,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "received" });
    expect(d.send).not.toHaveBeenCalled();
  });

  it("refuses unknown hosts, other content types and large or broken bodies", async () => {
    const cases: [Request, number][] = [
      [request(applyBody, { host: "unknown.example" }), 404],
      [request(applyBody, { "content-type": "text/plain" }), 415],
      [request("x".repeat(FORM_BODY_LIMIT_BYTES + 1)), 413],
      [request("{"), 400],
      [request("[]"), 400],
    ];
    for (const [incoming, status] of cases) {
      const d = deps();
      expect((await handleApply(incoming, d)).status).toBe(status);
      expect(d.send).not.toHaveBeenCalled();
    }
  });

  it("answers 503 on a queue failure and logs no submitted value", async () => {
    const d = deps();
    d.send.mockRejectedValue(new Error("SQS answered 500."));
    const spies = (["log", "info", "warn", "error"] as const).map((level) =>
      vi.spyOn(console, level),
    );
    const response = await handleApply(request(applyBody), d);
    expect(response.status).toBe(503);
    const logged = JSON.stringify([
      d.logError.mock.calls,
      ...spies.map((spy) => spy.mock.calls),
    ]);
    for (const value of [
      ...Object.values(application.fields),
      application.policyVersion,
      ID,
    ]) {
      expect(logged).not.toContain(value.trim());
    }
    expect(d.logError).toHaveBeenCalledTimes(1);
    spies.forEach((spy) => spy.mockRestore());
  });
});
