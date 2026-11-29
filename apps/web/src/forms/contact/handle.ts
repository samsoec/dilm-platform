import {
  checkContactInquiry,
  type ContactQueueMessage,
  type ContactSubmitResponse,
  type TenantSlug,
} from "@dilm/shared-types";

import { answer, failure, invalid, readSubmission, reason } from "../http";

export interface ContactDeps {
  tenant(host: string | null): TenantSlug | null;
  newId(): string;
  send(message: ContactQueueMessage): Promise<void>;
  logError(message: string, detail: { error: string }): void;
}

export async function handleContact(
  request: Request,
  deps: ContactDeps,
): Promise<Response> {
  const read = await readSubmission(request, deps.tenant);
  if (read instanceof Response) return read;
  const { tenant, body } = read;
  const received = { status: "received" } satisfies ContactSubmitResponse;
  if (body === "trapped") return answer(200, received);
  const checked = checkContactInquiry(body);
  if (!checked.ok) return invalid(checked.problems);
  const { fields, locale, consent } = checked.inquiry;
  try {
    await deps.send({
      kind: "contact",
      submissionId: deps.newId(),
      tenant,
      locale,
      fields,
      consent,
    });
  } catch (error) {
    deps.logError("Contact inquiry could not be queued", {
      error: reason(error),
    });
    return failure(503, "The message could not be sent.");
  }
  return answer(200, received);
}
