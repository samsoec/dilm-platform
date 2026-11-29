import "server-only";

import { AwsClient } from "aws4fetch";

import { CV_UPLOAD_EXPIRY_SECONDS } from "@dilm/shared-types";

import type { CareerIntakeConfig } from "./config";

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
