import type { ReactNode } from "react";

export type GalleryEntry = {
  id: string;
  frame: "fit" | "full";
  interactionTarget?: string;
  render: () => ReactNode;
};

export const galleryEntries: GalleryEntry[] = [];
