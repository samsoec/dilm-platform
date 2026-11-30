import config from "@payload-config";
import { getPayload } from "payload";

import { handleSiteSitemap } from "../../../../../siteSitemap";

export async function GET(request: Request) {
  return handleSiteSitemap(request, () => getPayload({ config }));
}
