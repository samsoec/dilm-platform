import "server-only";

import { parseAliases, resolveTenant } from "../../tenant/resolveTenant";
import { presignCvUpload, sendCvMessage } from "./aws";
import { careerIntakeConfig } from "./config";
import type { ApplyDeps, PresignDeps } from "./handle";

function tenant(host: string | null) {
  return resolveTenant(host, parseAliases(process.env.TENANT_HOST_ALIASES));
}

function logError(message: string, detail: { error: string }) {
  console.error(message, detail);
}

export const presignDeps: PresignDeps = {
  tenant,
  logError,
  newId: () => crypto.randomUUID(),
  presign: async (upload) => presignCvUpload(careerIntakeConfig(), upload),
};

export const applyDeps: ApplyDeps = {
  tenant,
  logError,
  send: async (message) => sendCvMessage(careerIntakeConfig(), message),
};
