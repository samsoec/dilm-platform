import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { galleryEnabled } from "@/gallery/enabled";
import { resolveTenant } from "@/tenant/resolveTenant";

import { ibmPlexSans, inter, plusJakartaSans } from "@/styles/fonts";

import "@/styles/base.css";

export const metadata: Metadata = {
  title: "Component gallery",
  robots: { index: false, follow: false },
};

export default async function GalleryLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!galleryEnabled(process.env)) notFound();
  const tenant = resolveTenant((await headers()).get("host")) ?? "duniakimia";
  return (
    <html
      lang="en"
      data-tenant={tenant}
      className={`${plusJakartaSans.variable} ${ibmPlexSans.variable} ${inter.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
