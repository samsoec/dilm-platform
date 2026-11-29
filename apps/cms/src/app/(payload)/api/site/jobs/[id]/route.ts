import config from "@payload-config";
import { JOB_ID_MAX } from "@dilm/shared-types";
import { getPayload } from "payload";

import {
  parseSiteScope,
  readSiteJob,
  siteError,
  siteOk,
} from "../../../../../../siteApi";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const scope = parseSiteScope(new URL(request.url));
  if (scope instanceof Response) return scope;
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || Number(id) > JOB_ID_MAX) {
    return siteError("not-found", "Unknown job.");
  }
  try {
    const payload = await getPayload({ config });
    const job = await readSiteJob(payload, scope, Number(id));
    if (job === null) return siteError("not-found", "Unknown job.");
    return siteOk(job);
  } catch {
    return siteError("unavailable", "The CMS could not answer.");
  }
}
