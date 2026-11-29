import {
  awsService,
  queueSendConfig,
  required,
  type AwsKeys,
  type Env,
  type QueueSendConfig,
} from "../awsEnv";

export interface CareerIntakeConfig extends QueueSendConfig {
  bucket: string;
  s3: { endpoint?: string; keys: AwsKeys };
}

export function careerIntakeConfig(env: Env = process.env): CareerIntakeConfig {
  return {
    ...queueSendConfig(env),
    bucket: required(env, "S3_PRIVATE_BUCKET"),
    s3: awsService(env, "S3"),
  };
}
