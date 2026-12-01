import config from "@payload-config";
import { getPayload } from "payload";

import { handleSiteMessages } from "../../../../../siteNotFound";

export async function GET(request: Request) {
  return handleSiteMessages(request, () => getPayload({ config }));
}
