import config from "@payload-config";
import { getPayload } from "payload";

import { handleSiteRoute } from "../../../../../siteRouteRequest";

export async function GET(request: Request) {
  return handleSiteRoute(request, () => getPayload({ config }));
}
