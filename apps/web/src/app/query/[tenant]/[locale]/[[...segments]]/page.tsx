import type { Metadata } from "next";
import { draftMode } from "next/headers";

import {
  contentMetadata,
  renderContent,
  type ContentParams,
} from "@/rendering/renderContent";

export const dynamic = "force-dynamic";

type Search = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<ContentParams>;
}): Promise<Metadata> {
  const { isEnabled } = await draftMode();
  return contentMetadata(await params, { draft: isEnabled });
}

export default async function QueryPage({
  params,
  searchParams,
}: {
  params: Promise<ContentParams>;
  searchParams: Promise<Search>;
}) {
  const { q, page } = await searchParams;
  const { isEnabled } = await draftMode();
  return renderContent(await params, {
    draft: isEnabled,
    query: { q: first(q), page: first(page) },
  });
}
