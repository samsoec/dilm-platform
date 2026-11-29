import {
  checkCareerApplication,
  cvFileProblem,
  cvUploadKey,
  isCvContentType,
  type CareerApplyResponse,
  type CareerPresignResponse,
  type CareerUploadExpired,
  type SiteScope,
  type CvContentType,
  type CvQueueMessage,
  type TenantSlug,
} from "@dilm/shared-types";

import { answer, failure, invalid, readSubmission, reason } from "../http";
import { signUploadToken, verifyUploadToken } from "./token";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export interface PresignDeps {
  tenant(host: string | null): TenantSlug | null;
  newId(): string;
  secret(): Promise<string>;
  presign(upload: {
    key: string;
    contentType: CvContentType;
    size: number;
  }): Promise<string>;
  logError(message: string, detail: { error: string }): void;
}

export interface ApplyDeps {
  tenant(host: string | null): TenantSlug | null;
  secret(): Promise<string>;
  jobTitle(scope: SiteScope, jobId: number): Promise<string | null>;
  send(message: CvQueueMessage): Promise<void>;
  logError(message: string, detail: { error: string }): void;
}

export async function handlePresign(
  request: Request,
  deps: PresignDeps,
): Promise<Response> {
  const read = await readSubmission(request, deps.tenant);
  if (read instanceof Response) return read;
  const { tenant, body } = read;
  if (body === "trapped") {
    return answer(200, { status: "received" } satisfies CareerPresignResponse);
  }
  const checked = checkCareerApplication(body);
  const fileProblem = cvFileProblem(body.file);
  if (!checked.ok || fileProblem) {
    return invalid({
      ...(checked.ok ? {} : checked.problems),
      ...(fileProblem && { file: fileProblem }),
    });
  }
  const file = body.file as { contentType: CvContentType; size: number };
  const submissionId = deps.newId();
  const key = cvUploadKey(tenant, submissionId, file.contentType);
  try {
    const token = signUploadToken(
      { tenant, submissionId, contentType: file.contentType, key },
      await deps.secret(),
    );
    const url = await deps.presign({
      key,
      contentType: file.contentType,
      size: file.size,
    });
    return answer(200, {
      status: "upload",
      upload: {
        submissionId,
        token,
        url,
        headers: { "content-type": file.contentType },
      },
    } satisfies CareerPresignResponse);
  } catch (error) {
    deps.logError("CV upload could not be signed", { error: reason(error) });
    return failure(503, "The upload could not be started.");
  }
}

export async function handleApply(
  request: Request,
  deps: ApplyDeps,
): Promise<Response> {
  const read = await readSubmission(request, deps.tenant);
  if (read instanceof Response) return read;
  const { tenant, body } = read;
  const received = { status: "received" } satisfies CareerApplyResponse;
  if (body === "trapped") return answer(200, received);
  const checked = checkCareerApplication(body);
  if (!checked.ok) return invalid(checked.problems);
  const { submissionId, contentType } = body;
  if (typeof submissionId !== "string" || !UUID_PATTERN.test(submissionId)) {
    return invalid({ file: "required" });
  }
  if (!isCvContentType(contentType)) {
    return invalid({ file: "fileTypeNotAllowed" });
  }
  const { fields, jobId, locale, consent } = checked.application;
  const resumeFileKey = cvUploadKey(tenant, submissionId, contentType);
  try {
    const claim = { tenant, submissionId, contentType, key: resumeFileKey };
    if (!verifyUploadToken(body.token, claim, await deps.secret())) {
      return answer(409, { status: "expired" } satisfies CareerUploadExpired);
    }
    const position = await deps.jobTitle({ tenant, locale }, jobId);
    if (position === null) return invalid({ job: "unknownJob" });
    await deps.send({
      kind: "cv",
      submissionId,
      tenant,
      fields: { ...fields, position },
      resumeFileKey,
      consent,
    });
  } catch (error) {
    deps.logError("CV application could not be queued", {
      error: reason(error),
    });
    return failure(503, "The application could not be sent.");
  }
  return answer(200, received);
}
