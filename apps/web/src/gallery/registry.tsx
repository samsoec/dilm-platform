import type { ReactNode } from "react";

import { brandEntries } from "./brand";
import { buttonEntries } from "./buttons";
import { iconEntries } from "./icons";

export type GalleryEntry = {
  id: string;
  frame: "fit" | "full";
  interactionTarget?: string;
  render: () => ReactNode;
};

export const galleryEntries: GalleryEntry[] = [
  ...iconEntries,
  ...buttonEntries,
  ...brandEntries,
];
