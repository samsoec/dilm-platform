import {
  CAREER_APPLY_PATH,
  CAREER_PRESIGN_PATH,
  type CareerPresignResponse,
  type CareerRejection,
} from "@dilm/shared-types";

import {
  CareerRejectedError,
  CareerUploadExpiredError,
  type CareerServices,
} from "./machine";

export const REQUEST_TIMEOUT_MS = 25_000;
export const UPLOAD_TIMEOUT_MS = 120_000;

export interface ServiceDeps {
  fetcher?: typeof fetch;
  newUpload?: () => XMLHttpRequest;
}

export function careerServices(deps: ServiceDeps = {}): CareerServices {
  const fetcher: typeof fetch =
    deps.fetcher ?? ((input, init) => fetch(input, init));
  const newUpload = deps.newUpload ?? (() => new XMLHttpRequest());

  async function post<T>(
    path: string,
    body: object,
    signal: AbortSignal,
  ): Promise<T> {
    const controller = new AbortController();
    const abort = () => controller.abort();
    const timer = setTimeout(abort, REQUEST_TIMEOUT_MS);
    signal.addEventListener("abort", abort, { once: true });
    let response: Response;
    let answer: T | CareerRejection | null;
    try {
      response = await fetcher(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      answer = (await response.json().catch(() => null)) as
        T | CareerRejection | null;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
    }
    if ((answer as { status?: string } | null)?.status === "expired") {
      throw new CareerUploadExpiredError();
    }
    const rejection = answer as Partial<CareerRejection> | null;
    if (rejection?.status === "invalid" && rejection.problems) {
      throw new CareerRejectedError(rejection.problems);
    }
    if (!response.ok || answer === null) {
      throw new Error(`The form service answered ${response.status}.`);
    }
    return answer as T;
  }

  return {
    async presign(request, signal) {
      const answer = await post<CareerPresignResponse>(
        CAREER_PRESIGN_PATH,
        request,
        signal,
      );
      if (answer.status !== "received" && answer.status !== "upload") {
        throw new Error("The form service sent an unknown answer.");
      }
      return answer;
    },
    upload({ ticket, file }, signal, onProgress) {
      return new Promise<void>((resolve, reject) => {
        if (signal.aborted) {
          reject(new Error("The upload was cancelled."));
          return;
        }
        const request = newUpload();
        const cancel = () => request.abort();
        const fail = (message: string) => () => {
          signal.removeEventListener("abort", cancel);
          reject(new Error(message));
        };
        request.open("PUT", ticket.url);
        request.timeout = UPLOAD_TIMEOUT_MS;
        for (const [name, value] of Object.entries(ticket.headers)) {
          request.setRequestHeader(name, value);
        }
        request.upload.onprogress = (event) => {
          if (event.lengthComputable && event.total > 0) {
            onProgress((event.loaded / event.total) * 100);
          }
        };
        request.onload = () => {
          signal.removeEventListener("abort", cancel);
          if (request.status >= 200 && request.status < 300) resolve();
          else reject(new Error(`The upload answered ${request.status}.`));
        };
        request.onerror = fail("The upload failed.");
        request.ontimeout = fail("The upload timed out.");
        request.onabort = fail("The upload was cancelled.");
        signal.addEventListener("abort", cancel, { once: true });
        request.send(file);
      });
    },
    async enqueue(request, signal) {
      const answer = await post<{ status?: string }>(
        CAREER_APPLY_PATH,
        request,
        signal,
      );
      if (answer.status !== "received") {
        throw new Error("The form service sent an unknown answer.");
      }
    },
  };
}
