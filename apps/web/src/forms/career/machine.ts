import { assign, fromCallback, fromPromise, setup } from "xstate";

import {
  HONEYPOT_FIELD,
  checkCareerApplication,
  cvContentType,
  cvFileProblem,
  type CareerApplication,
  type CareerApplyRequest,
  type CareerPresignRequest,
  type CareerPresignResponse,
  type CareerProblems,
  type CvContentType,
  type CvUploadTicket,
} from "@dilm/shared-types";

export type CvFile = Blob & { name?: string };

export type CareerForm = CareerApplication & { file?: CvFile };

export interface UploadJob {
  ticket: CvUploadTicket;
  file: CvFile;
}

export interface CareerServices {
  presign(
    request: CareerPresignRequest,
    signal: AbortSignal,
  ): Promise<CareerPresignResponse>;
  upload(
    job: UploadJob,
    signal: AbortSignal,
    onProgress: (percent: number) => void,
  ): Promise<void>;
  enqueue(request: CareerApplyRequest, signal: AbortSignal): Promise<void>;
}

export class CareerRejectedError extends Error {
  constructor(readonly problems: CareerProblems) {
    super("The application was rejected.");
    this.name = "CareerRejectedError";
  }
}

export class CareerUploadExpiredError extends Error {
  constructor() {
    super("The upload is no longer valid.");
    this.name = "CareerUploadExpiredError";
  }
}

export type CareerStep = "presign" | "upload" | "enqueue";

export type CareerEvent =
  | { type: "SUBMIT"; form: CareerForm }
  | { type: "CANCEL" }
  | { type: "RETRY" }
  | { type: "RESET" }
  | { type: "PROGRESS"; percent: number }
  | { type: "UPLOADED" }
  | { type: "UPLOAD_FAILED" };

export interface CareerContext {
  form?: CareerForm;
  problems: CareerProblems;
  ticket?: CvUploadTicket;
  progress: number;
  failedStep?: CareerStep;
  renewed: boolean;
}

function contentTypeOf(file: CvFile): CvContentType | undefined {
  return cvContentType({ type: file.type, name: file.name });
}

export function careerFormProblems(form: CareerForm): CareerProblems {
  const checked = checkCareerApplication(form);
  const fileProblem = form.file
    ? cvFileProblem({
        contentType: contentTypeOf(form.file),
        size: form.file.size,
      })
    : "required";
  return {
    ...(checked.ok ? {} : checked.problems),
    ...(fileProblem && { file: fileProblem }),
  };
}

function application(form: CareerForm): CareerApplication {
  return {
    fields: form.fields,
    jobId: form.jobId,
    locale: form.locale,
    consent: form.consent,
    policyVersion: form.policyVersion,
    [HONEYPOT_FIELD]: form[HONEYPOT_FIELD],
  };
}

const fresh = (): CareerContext => ({
  form: undefined,
  problems: {},
  ticket: undefined,
  progress: 0,
  failedStep: undefined,
  renewed: false,
});

export function createCareerMachine(services: CareerServices) {
  return setup({
    types: {
      context: {} as CareerContext,
      events: {} as CareerEvent,
    },
    actors: {
      presign: fromPromise<CareerPresignResponse, CareerForm>(
        ({ input, signal }) => {
          const file = input.file!;
          return services.presign(
            {
              ...application(input),
              file: { contentType: contentTypeOf(file)!, size: file.size },
            },
            signal,
          );
        },
      ),
      upload: fromCallback<CareerEvent, UploadJob>(({ input, sendBack }) => {
        const controller = new AbortController();
        services
          .upload(input, controller.signal, (percent) =>
            sendBack({ type: "PROGRESS", percent }),
          )
          .then(
            () => sendBack({ type: "UPLOADED" }),
            () => sendBack({ type: "UPLOAD_FAILED" }),
          );
        return () => controller.abort();
      }),
      enqueue: fromPromise<void, { form: CareerForm; ticket: CvUploadTicket }>(
        ({ input, signal }) =>
          services.enqueue(
            {
              ...application(input.form),
              submissionId: input.ticket.submissionId,
              token: input.ticket.token,
              contentType: contentTypeOf(input.form.file!)!,
            },
            signal,
          ),
      ),
    },
    actions: {
      take: assign(({ event }) => {
        if (event.type !== "SUBMIT") return {};
        return {
          ...fresh(),
          form: event.form,
          problems: careerFormProblems(event.form),
        };
      }),
      clear: assign(fresh),
    },
  }).createMachine({
    id: "careerApplication",
    initial: "idle",
    context: fresh,
    states: {
      idle: {
        on: { SUBMIT: { target: "validating", actions: "take" } },
      },
      validating: {
        always: [
          {
            guard: ({ context }) => Object.keys(context.problems).length > 0,
            target: "idle",
          },
          { target: "presigning" },
        ],
      },
      presigning: {
        invoke: {
          src: "presign",
          input: ({ context }) => context.form!,
          onDone: [
            {
              guard: ({ event }) => event.output.status === "received",
              target: "received",
            },
            {
              target: "uploading",
              actions: assign({
                ticket: ({ event }) =>
                  event.output.status === "upload"
                    ? event.output.upload
                    : undefined,
              }),
            },
          ],
          onError: [
            {
              guard: ({ event }) => event.error instanceof CareerRejectedError,
              target: "idle",
              actions: assign({
                problems: ({ event }) =>
                  (event.error as CareerRejectedError).problems,
              }),
            },
            {
              target: "failed",
              actions: assign({ failedStep: "presign" }),
            },
          ],
        },
        on: { CANCEL: { target: "idle", actions: "clear" } },
      },
      uploading: {
        entry: assign({ progress: 0 }),
        invoke: {
          src: "upload",
          input: ({ context }) => ({
            ticket: context.ticket!,
            file: context.form!.file!,
          }),
        },
        on: {
          PROGRESS: {
            actions: assign({
              progress: ({ event }) =>
                Math.min(100, Math.max(0, Math.round(event.percent))),
            }),
          },
          UPLOADED: {
            target: "enqueuing",
            actions: assign({ progress: 100 }),
          },
          UPLOAD_FAILED: {
            target: "failed",
            actions: assign({ failedStep: "upload" }),
          },
          CANCEL: { target: "idle", actions: "clear" },
        },
      },
      enqueuing: {
        invoke: {
          src: "enqueue",
          input: ({ context }) => ({
            form: context.form!,
            ticket: context.ticket!,
          }),
          onDone: { target: "received" },
          onError: [
            {
              guard: ({ context, event }) =>
                event.error instanceof CareerUploadExpiredError &&
                !context.renewed,
              target: "presigning",
              actions: assign({ renewed: true, ticket: undefined }),
            },
            {
              guard: ({ event }) =>
                event.error instanceof CareerUploadExpiredError,
              target: "failed",
              actions: assign({ failedStep: "presign" }),
            },
            {
              guard: ({ event }) => event.error instanceof CareerRejectedError,
              target: "idle",
              actions: assign({
                problems: ({ event }) =>
                  (event.error as CareerRejectedError).problems,
              }),
            },
            {
              target: "failed",
              actions: assign({ failedStep: "enqueue" }),
            },
          ],
        },
      },
      failed: {
        on: {
          RETRY: [
            {
              guard: ({ context }) => context.failedStep === "enqueue",
              target: "enqueuing",
              actions: assign({ failedStep: undefined, renewed: false }),
            },
            {
              target: "presigning",
              actions: assign({
                failedStep: undefined,
                ticket: undefined,
                renewed: false,
              }),
            },
          ],
          SUBMIT: { target: "validating", actions: "take" },
          CANCEL: { target: "idle", actions: "clear" },
        },
      },
      received: {
        entry: assign({ form: undefined, ticket: undefined }),
        on: { RESET: { target: "idle", actions: "clear" } },
      },
    },
  });
}
