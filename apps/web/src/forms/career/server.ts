import "server-only";

import { loadCvUploadSecret } from "@dilm/runtime-config";

import { sendQueueMessage } from "../queue";
import { logError, tenant } from "../server";
import { presignCvUpload } from "./aws";
import { careerIntakeConfig } from "./config";
import type { ApplyDeps, PresignDeps } from "./handle";
import { readJobTitle } from "./job";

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
  send: async (message) => sendQueueMessage(careerIntakeConfig(), message),
};
