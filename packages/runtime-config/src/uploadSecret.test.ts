import { describe, expect, it, vi } from "vitest";

import { loadCvUploadSecret } from "./aws";

describe("loadCvUploadSecret", () => {
  it("reads only its own parameter", async () => {
    const ssmParameters = vi.fn(async () => ({ CV_UPLOAD_SECRET: " s " }));
    const env = { RUNTIME_CONFIG_SSM_PREFIX: "/dilm/staging/" };
    expect(await loadCvUploadSecret(env, { ssmParameters })).toBe("s");
    expect(ssmParameters).toHaveBeenCalledWith(
      "/dilm/staging",
      ["CV_UPLOAD_SECRET"],
      "ap-southeast-3",
    );
  });

  it("reads the environment locally and fails when unset", async () => {
    const env = { RUNTIME_CONFIG_SOURCE: "env", CV_UPLOAD_SECRET: "local" };
    expect(await loadCvUploadSecret(env)).toBe("local");
    await expect(
      loadCvUploadSecret({ RUNTIME_CONFIG_SOURCE: "env" }),
    ).rejects.toThrow("CV_UPLOAD_SECRET");
  });
});
