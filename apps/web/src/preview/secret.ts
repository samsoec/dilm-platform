import "server-only";

import { loadPreviewSecret } from "@dilm/runtime-config";

let stored: Promise<string> | undefined;

export async function previewSecret(
  env: Record<string, string | undefined> = process.env,
): Promise<string> {
  const direct = env.PREVIEW_SECRET?.trim();
  if (direct) return direct;
  stored ??= loadPreviewSecret(env).catch((error: unknown) => {
    stored = undefined;
    throw error;
  });
  try {
    return await stored;
  } catch (error) {
    console.error("The preview secret could not be read", error);
    return "";
  }
}
