import { describe, expect, it } from "vitest";

import { presignCvUpload } from "./aws";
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

describe("careerIntakeConfig", () => {
  it("names the missing setting", () => {
    expect(() =>
      careerIntakeConfig({ ...lambdaEnv, CV_QUEUE_URL: "" }),
    ).toThrow("CV_QUEUE_URL");
  });
});
