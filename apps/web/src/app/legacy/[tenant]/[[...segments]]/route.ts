import { handleLegacy } from "@/rendering/legacy";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tenant: string; segments?: string[] }> },
) {
  return handleLegacy(await params);
}
