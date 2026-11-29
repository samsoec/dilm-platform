import "server-only";

import { AwsClient } from "aws4fetch";

import {
  CV_UPLOAD_EXPIRY_SECONDS,
  type CvQueueMessage,
} from "@dilm/shared-types";

import type { CareerIntakeConfig } from "./config";

export const SQS_TIMEOUT_MS = 8_000;

function objectUrl(config: CareerIntakeConfig, key: string): URL {
  const { endpoint } = config.s3;
  const base = endpoint
    ? `${endpoint}/${config.bucket}`
    : `https://${config.bucket}.s3.${config.region}.amazonaws.com`;
  return new URL(`${base}/${key}`);
}

export async function presignCvUpload(
  config: CareerIntakeConfig,
  upload: { key: string; contentType: string; size: number },
): Promise<string> {
  const client = new AwsClient({
    ...config.s3.keys,
    service: "s3",
    region: config.region,
  });
  const url = objectUrl(config, upload.key);
  url.searchParams.set("X-Amz-Expires", String(CV_UPLOAD_EXPIRY_SECONDS));
  const signed = await client.sign(url.toString(), {
    method: "PUT",
    headers: {
      "content-type": upload.contentType,
      "content-length": String(upload.size),
    },
    aws: { signQuery: true, allHeaders: true },
  });
  return signed.url;
}

export async function sendCvMessage(
  config: CareerIntakeConfig,
  message: CvQueueMessage,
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
