import { JAKARTA_REGION } from "../awsEnv";

type Env = Record<string, string | undefined>;

export function cvUploadOrigin(env: Env = process.env): string | null {
  const endpoint = env.S3_ENDPOINT?.trim();
  if (endpoint) return new URL(endpoint).origin;
  const bucket = env.S3_PRIVATE_BUCKET?.trim();
  if (!bucket) return null;
  const region = env.AWS_REGION?.trim() || JAKARTA_REGION;
  return `https://${bucket}.s3.${region}.amazonaws.com`;
}
