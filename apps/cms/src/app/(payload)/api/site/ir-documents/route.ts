import config from "@payload-config";
import { getPayload } from "payload";

import { handleSiteIrDocuments } from "../../../../../siteIrDocuments";

export async function GET(request: Request) {
  return handleSiteIrDocuments(request, () => getPayload({ config }));
}
