import { HONEYPOT_FIELD, type TenantSlug } from "@dilm/shared-types";

export const FORM_BODY_LIMIT_BYTES = 16 * 1024;

export function answer(status: number, body: object): Response {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export function failure(status: number, error: string): Response {
  return answer(status, { status: "error", error });
}

export function invalid(problems: object): Response {
  return answer(400, { status: "invalid", problems });
}

export function reason(error: unknown): string {
  return error instanceof Error ? error.message : "unknown error";
}

export async function readSubmission(
  request: Request,
  tenant: (host: string | null) => TenantSlug | null,
): Promise<
  Response | { tenant: TenantSlug; body: Record<string, unknown> | "trapped" }
> {
  const slug = tenant(request.headers.get("host"));
  if (slug === null) return failure(404, "Unknown site.");
  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json")) {
    return failure(415, "Send JSON.");
  }
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > FORM_BODY_LIMIT_BYTES) return failure(413, "Too large.");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > FORM_BODY_LIMIT_BYTES) {
    return failure(413, "Too large.");
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return failure(400, "The body is not JSON.");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return failure(400, "The body must be an object.");
  }
  const trap = (body as Record<string, unknown>)[HONEYPOT_FIELD];
  const trapped = trap !== undefined && trap !== null && trap !== "";
  return {
    tenant: slug,
    body: trapped ? "trapped" : (body as Record<string, unknown>),
  };
}
