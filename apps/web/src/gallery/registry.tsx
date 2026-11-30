import type { ReactNode } from "react";

import { buttonEntries } from "./buttons";
import { formEntries } from "./forms";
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
  ...formEntries,
];
