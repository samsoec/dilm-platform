import "server-only";

import {
  siteJobEndpoint,
  type SiteJob,
  type SiteScope,
} from "@dilm/shared-types";

import { readSite, type ReadOptions } from "../../content/client";
import { ContentError } from "../../content/errors";

export const JOB_READ_TIMEOUT_MS = 8_000;

export async function readJobTitle(
  scope: SiteScope,
  jobId: number,
  options: ReadOptions = {},
): Promise<string | null> {
  try {
    const job = await readSite<SiteJob>(siteJobEndpoint(jobId), scope, {
      timeoutMs: JOB_READ_TIMEOUT_MS,
      ...options,
      cache: false,
    });
    if (job.id !== jobId || !job.title) {
      throw new ContentError("contract", "The CMS answered for another job.");
    }
    return job.title;
  } catch (error) {
    if (error instanceof ContentError && error.kind === "not-found") {
      return null;
    }
    throw error;
  }
}
