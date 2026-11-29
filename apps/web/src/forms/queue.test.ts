import { describe, expect, it, vi } from "vitest";

import type { QueueMessage } from "@dilm/shared-types";

import { queueSendConfig } from "./awsEnv";
import { sendQueueMessage } from "./queue";

const lambdaEnv = {
  AWS_REGION: "ap-southeast-3",
  AWS_ACCESS_KEY_ID: "AKIDEXAMPLE",
  AWS_SECRET_ACCESS_KEY: "secret",
  AWS_SESSION_TOKEN: "session",
  CV_QUEUE_URL: "https://sqs.ap-southeast-3.amazonaws.com/1/dilm-staging",
};

const message = { kind: "contact", submissionId: "id" } as QueueMessage;

describe("sendQueueMessage", () => {
  it("sends a signed SendMessage to the queue without any bucket setting", async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response("{}"));
    await sendQueueMessage(queueSendConfig(lambdaEnv), message, fetcher);
    const sent = fetcher.mock.calls[0]![0] as Request;
    expect(sent.url).toBe("https://sqs.ap-southeast-3.amazonaws.com/");
    expect(sent.headers.get("x-amz-target")).toBe("AmazonSQS.SendMessage");
    expect(sent.headers.get("authorization")).toContain(
      "/ap-southeast-3/sqs/aws4_request",
    );
    const body = (await sent.json()) as Record<string, string>;
    expect(body.QueueUrl).toBe(lambdaEnv.CV_QUEUE_URL);
    expect(JSON.parse(body.MessageBody!)).toEqual(message);
  });

  it("throws when the queue refuses", async () => {
    await expect(
      sendQueueMessage(
        queueSendConfig(lambdaEnv),
        message,
        async () => new Response("no", { status: 403 }),
      ),
    ).rejects.toThrow("403");
  });
});
