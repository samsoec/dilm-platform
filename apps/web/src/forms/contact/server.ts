import "server-only";

import { queueSendConfig } from "../awsEnv";
import { sendQueueMessage } from "../queue";
import { logError, tenant } from "../server";
import type { ContactDeps } from "./handle";

export const contactDeps: ContactDeps = {
  tenant,
  logError,
  newId: () => crypto.randomUUID(),
  send: async (message) => sendQueueMessage(queueSendConfig(), message),
};
