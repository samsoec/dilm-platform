import config from "@payload-config";
import { getPayload } from "payload";

import { parseSiteScope, siteError, siteOk } from "../../../../../siteApi";
import { readSiteLayout } from "../../../../../siteLayout";

export async function GET(request: Request) {
  const scope = parseSiteScope(new URL(request.url));
  if (scope instanceof Response) return scope;
  try {
    const payload = await getPayload({ config });
    return siteOk(await readSiteLayout(payload, scope));
  } catch {
    return siteError("unavailable", "The CMS could not answer.");
  }
}
