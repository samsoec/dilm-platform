import type { Metadata } from "next";
import { draftMode } from "next/headers";

import {
  contentMetadata,
  renderContent,
  type ContentParams,
} from "@/rendering/renderContent";

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<ContentParams>;
}): Promise<Metadata> {
  const { isEnabled } = await draftMode();
  return contentMetadata(await params, { draft: isEnabled });
}

export default async function Page({
  params,
}: {
  params: Promise<ContentParams>;
}) {
  const { isEnabled } = await draftMode();
  return renderContent(await params, { draft: isEnabled });
}
