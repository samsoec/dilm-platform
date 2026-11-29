import { describe, expect, it, vi } from "vitest";

import type { CvQueueMessage } from "@dilm/shared-types";

import { presignCvUpload, sendCvMessage } from "./aws";
import { careerIntakeConfig } from "./config";
import { cvUploadOrigin } from "./uploadOrigin";

const lambdaEnv = {
  AWS_REGION: "ap-southeast-3",
  AWS_ACCESS_KEY_ID: "AKIDEXAMPLE",
  AWS_SECRET_ACCESS_KEY: "secret",
  AWS_SESSION_TOKEN: "session",
  S3_PRIVATE_BUCKET: "dilm-staging-cv-private",
  CV_QUEUE_URL: "https://sqs.ap-southeast-3.amazonaws.com/1/dilm-staging",
};

const message = { kind: "cv", submissionId: "id" } as CvQueueMessage;

describe("presignCvUpload", () => {
  it("signs a short PUT bound to the key, content type and size", async () => {
    const url = new URL(
      await presignCvUpload(careerIntakeConfig(lambdaEnv), {
        key: "cv/indoacid/a.pdf",
        contentType: "application/pdf",
        size: 10,
      }),
    );
    expect(url.host).toBe(
      "dilm-staging-cv-private.s3.ap-southeast-3.amazonaws.com",
    );
    expect(url.pathname).toBe("/cv/indoacid/a.pdf");
    expect(url.searchParams.get("X-Amz-Expires")).toBe("300");
    expect(url.searchParams.get("X-Amz-SignedHeaders")).toBe(
      "content-length;content-type;host",
    );
    expect(url.searchParams.get("X-Amz-Security-Token")).toBe("session");
    expect(url.searchParams.get("X-Amz-Signature")).toMatch(/^[0-9a-f]{64}$/);
    expect(cvUploadOrigin(lambdaEnv)).toBe(url.origin);
  });

  it("uses path style on a local endpoint", async () => {
    const env = {
      ...lambdaEnv,
      S3_ENDPOINT: "http://localhost:9000",
      S3_ACCESS_KEY_ID: "local",
      S3_SECRET_ACCESS_KEY: "local",
    };
    const url = await presignCvUpload(careerIntakeConfig(env), {
      key: "cv/indoacid/a.pdf",
      contentType: "application/pdf",
      size: 10,
    });
    expect(url).toContain(
      "http://localhost:9000/dilm-staging-cv-private/cv/indoacid/a.pdf?",
    );
    expect(cvUploadOrigin(env)).toBe("http://localhost:9000");
  });
});

describe("sendCvMessage", () => {
  it("sends a signed SendMessage to the CV queue", async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response("{}"));
    await sendCvMessage(careerIntakeConfig(lambdaEnv), message, fetcher);
    const sent = fetcher.mock.calls[0]![0] as Request;
    expect(sent.url).toBe("https://sqs.ap-southeast-3.amazonaws.com/");
    expect(sent.headers.get("x-amz-target")).toBe("AmazonSQS.SendMessage");
    expect(sent.headers.get("authorization")).toContain(
      "/ap-southeast-3/sqs/aws4_request",
    );
    const body = (await sent.json()) as Record<string, string>;
    expect(body.QueueUrl).toBe(lambdaEnv.CV_QUEUE_URL);
    expect(JSON.parse(body.MessageBody!)).toEqual(message);
  });

  it("throws when the queue refuses", async () => {
    await expect(
      sendCvMessage(
        careerIntakeConfig(lambdaEnv),
        message,
        async () => new Response("no", { status: 403 }),
      ),
    ).rejects.toThrow("403");
  });

  it("names the missing setting", () => {
    expect(() =>
      careerIntakeConfig({ ...lambdaEnv, CV_QUEUE_URL: "" }),
    ).toThrow("CV_QUEUE_URL");
  });
});
