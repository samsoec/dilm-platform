import { handleApply } from "@/forms/career/handle";
import { applyDeps } from "@/forms/career/server";

export const dynamic = "force-dynamic";

export function POST(request: Request): Promise<Response> {
  return handleApply(request, applyDeps);
}
