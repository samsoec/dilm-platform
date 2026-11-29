type Env = Record<string, string | undefined>;

export const JAKARTA_REGION = "ap-southeast-3";

export interface AwsKeys {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
}

export interface CareerIntakeConfig {
  region: string;
  bucket: string;
  queueUrl: string;
  s3: { endpoint?: string; keys: AwsKeys };
  sqs: { endpoint?: string; keys: AwsKeys };
}

function required(env: Env, name: string): string {
  const value = env[name]?.trim();
  if (!value) throw new Error(`${name} is not set.`);
  return value;
}

function service(env: Env, prefix: "S3" | "SQS") {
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

export function careerIntakeConfig(env: Env = process.env): CareerIntakeConfig {
  return {
    region: env.AWS_REGION?.trim() || JAKARTA_REGION,
    bucket: required(env, "S3_PRIVATE_BUCKET"),
    queueUrl: required(env, "CV_QUEUE_URL"),
    s3: service(env, "S3"),
    sqs: service(env, "SQS"),
  };
}
