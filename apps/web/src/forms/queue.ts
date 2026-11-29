import "server-only";

import { AwsClient } from "aws4fetch";

import type { QueueMessage } from "@dilm/shared-types";

import type { QueueSendConfig } from "./awsEnv";

export const SQS_TIMEOUT_MS = 8_000;

export async function sendQueueMessage(
  config: QueueSendConfig,
  message: QueueMessage,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const client = new AwsClient({
    ...config.sqs.keys,
    service: "sqs",
    region: config.region,
  });
  const endpoint =
    config.sqs.endpoint ?? `https://sqs.${config.region}.amazonaws.com`;
  const request = await client.sign(`${endpoint}/`, {
    method: "POST",
    headers: {
      "content-type": "application/x-amz-json-1.0",
      "x-amz-target": "AmazonSQS.SendMessage",
    },
    body: JSON.stringify({
      QueueUrl: config.queueUrl,
      MessageBody: JSON.stringify(message),
    }),
  });
  const response = await fetcher(request, {
    signal: AbortSignal.timeout(SQS_TIMEOUT_MS),
  });
  await response.arrayBuffer();
  if (!response.ok) {
    throw new Error(`SQS answered ${response.status}.`);
  }
}
