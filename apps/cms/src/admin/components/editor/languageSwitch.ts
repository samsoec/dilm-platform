import type { FieldProblem } from "../../../publish/confirmations";

export const SAVE_DRAFT_AND_OPEN_INDONESIAN = "Save draft and open Indonesian";

export const SAVE_DRAFT_AND_SWITCH_TITLE = "Save draft and switch?";

const STRUCTURE_REFUSAL = /^Rows can only be added, removed or reordered/;

const MISSING_INDONESIAN = /^Add the consent text in [^.]*Indonesian/;

export function needsIndonesian(
  problems: readonly FieldProblem[],
  locale: string,
): boolean {
  return (
    locale !== "id" &&
    problems.some((problem) => MISSING_INDONESIAN.test(problem.message))
  );
}

export function isStructureRefusal(message: unknown): boolean {
  return typeof message === "string" && STRUCTURE_REFUSAL.test(message);
}

export function refusalMessageOf(body: unknown): string | undefined {
  const errors = (body as { errors?: { message?: unknown }[] } | null)?.errors;
  const found = errors?.find((error) => isStructureRefusal(error?.message));
  return found ? (found.message as string) : undefined;
}

export function withLocale(href: string, locale: string): string {
  const url = new URL(href, "http://admin.invalid");
  url.searchParams.set("locale", locale);
  return `${url.pathname}${url.search}${url.hash}`;
}

export function draftSaveAction(action: string): string {
  return action.includes("draft=true")
    ? action
    : `${action}${action.includes("?") ? "&" : "?"}draft=true`;
}

export type DraftSave = { ok: boolean; createdId?: string | number };

type SubmitResult = { res: { ok: boolean } } | undefined | void;

export async function saveDraftDocument(input: {
  id: string | number | undefined;
  action: string;
  getData: () => unknown;
  submit: (options: {
    action: string;
    overrides: Record<string, unknown>;
    skipValidation: boolean;
    disableSuccessStatus: boolean;
  }) => Promise<SubmitResult>;
}): Promise<DraftSave> {
  const action = draftSaveAction(input.action);
  if (input.id !== undefined) {
    const result = await input
      .submit({
        action,
        overrides: { _status: "draft" },
        skipValidation: true,
        disableSuccessStatus: true,
      })
      .catch(() => undefined);
    return { ok: Boolean(result && result.res.ok) };
  }
  const response = await fetch(action, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...(input.getData() as object),
      _status: "draft",
    }),
  }).catch(() => undefined);
  if (!response?.ok) return { ok: false };
  const body = (await response.json().catch(() => undefined)) as
    { doc?: { id?: string | number } } | undefined;
  const createdId = body?.doc?.id;
  return createdId === undefined ? { ok: false } : { ok: true, createdId };
}

export function createdUrl(href: string, id: string | number): string {
  const url = new URL(href, "http://admin.invalid");
  url.pathname = url.pathname.replace(/\/create\/?$/, `/${id}`);
  return `${url.pathname}${url.search}${url.hash}`;
}
