import { handleContact } from "@/forms/contact/handle";
import { contactDeps } from "@/forms/contact/server";

export const dynamic = "force-dynamic";

export function POST(request: Request): Promise<Response> {
  return handleContact(request, contactDeps);
}
