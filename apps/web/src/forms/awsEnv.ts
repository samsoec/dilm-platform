export type Env = Record<string, string | undefined>;

export const JAKARTA_REGION = "ap-southeast-3";

export interface AwsKeys {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
}

export interface QueueSendConfig {
  region: string;
  queueUrl: string;
  sqs: { endpoint?: string; keys: AwsKeys };
}

export function required(env: Env, name: string): string {
  const value = env[name]?.trim();
  if (!value) throw new Error(`${name} is not set.`);
  return value;
}

export function awsService(env: Env, prefix: "S3" | "SQS") {
  const endpoint = env[`${prefix}_ENDPOINT`]?.trim().replace(/\/+$/, "");
  if (endpoint) {
    return {
      endpoint,
      keys: {
        accessKeyId: required(env, `${prefix}_ACCESS_KEY_ID`),
        secretAccessKey: required(env, `${prefix}_SECRET_ACCESS_KEY`),
      },
    };
  }
  return {
    keys: {
      accessKeyId: required(env, "AWS_ACCESS_KEY_ID"),
      secretAccessKey: required(env, "AWS_SECRET_ACCESS_KEY"),
      sessionToken: env.AWS_SESSION_TOKEN,
    },
  };
}

export function queueSendConfig(env: Env = process.env): QueueSendConfig {
  return {
    region: env.AWS_REGION?.trim() || JAKARTA_REGION,
    queueUrl: required(env, "CV_QUEUE_URL"),
    sqs: awsService(env, "SQS"),
  };
}
