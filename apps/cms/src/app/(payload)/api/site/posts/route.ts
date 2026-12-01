import config from "@payload-config";
import { getPayload } from "payload";

import { handleSitePosts } from "../../../../../sitePosts";

export async function GET(request: Request) {
  return handleSitePosts(request, () => getPayload({ config }));
}
