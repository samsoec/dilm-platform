import { handlePresign } from "@/forms/career/handle";
import { presignDeps } from "@/forms/career/server";

export const dynamic = "force-dynamic";

export function POST(request: Request): Promise<Response> {
  return handlePresign(request, presignDeps);
}
