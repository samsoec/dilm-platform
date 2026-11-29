import config from "@payload-config";
import { getPayload } from "payload";

import { handleSiteRedirect } from "../../../../../siteRouteRequest";

export async function GET(request: Request) {
  return handleSiteRedirect(request, () => getPayload({ config }));
}
