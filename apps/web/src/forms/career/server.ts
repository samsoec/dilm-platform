import "server-only";

import { loadCvUploadSecret } from "@dilm/runtime-config";

import { parseAliases, resolveTenant } from "../../tenant/resolveTenant";
import { presignCvUpload, sendCvMessage } from "./aws";
import { careerIntakeConfig } from "./config";
import type { ApplyDeps, PresignDeps } from "./handle";
import { readJobTitle } from "./job";

function tenant(host: string | null) {
  return resolveTenant(host, parseAliases(process.env.TENANT_HOST_ALIASES));
}

function logError(message: string, detail: { error: string }) {
  console.error(message, detail);
}

let cachedSecret: Promise<string> | undefined;

function secret(): Promise<string> {
  cachedSecret ??= loadCvUploadSecret(process.env).catch((error: unknown) => {
    cachedSecret = undefined;
    throw error;
  });
  return cachedSecret;
}

export const presignDeps: PresignDeps = {
  secret,
  tenant,
  logError,
  newId: () => crypto.randomUUID(),
  presign: async (upload) => presignCvUpload(careerIntakeConfig(), upload),
};

export const applyDeps: ApplyDeps = {
  secret,
  jobTitle: (scope, jobId) => readJobTitle(scope, jobId),
  tenant,
  logError,
  send: async (message) => sendCvMessage(careerIntakeConfig(), message),
};
