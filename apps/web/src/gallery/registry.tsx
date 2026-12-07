import type { ReactNode } from "react";

import { brandEntries } from "./brand";
import { buttonEntries } from "./buttons";
import { articleEntries } from "./article";
import { carouselEntries } from "./carousels";
import { cardEntries } from "./cards";
import { catalogCardEntries } from "./catalogCards";
import {
  contactEntitiesEntries,
  contactEntries,
  contactLocationEntries,
} from "./contact";
import { contentCardEntries } from "./contentCards";
import { featureGridEntries } from "./featureGrid";
import { jobShowcaseEntries } from "./jobShowcase";
import { formEntries } from "./forms";
import { heroEntries } from "./heroes";
import { iconEntries } from "./icons";
import { jobListingEntries } from "./jobListing";
import { listingEntries } from "./listing";
import { managementSystemEntries } from "./managementSystem";
import { mapEntries } from "./maps";
import { navigationEntries } from "./navigation";
import { notFoundEntries } from "./notFound";
import { investorEntries } from "./investor";
import { jobDetailEntries } from "./jobDetail";
import { postDetailEntries } from "./postDetail";
import { popupEntries } from "./popups";
import { shellEntries } from "./shell";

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
  ...navigationEntries,
  ...cardEntries,
  ...catalogCardEntries,
  ...contentCardEntries,
  ...carouselEntries,
  ...formEntries,
  ...mapEntries,
  ...popupEntries,
  ...shellEntries,
  ...heroEntries,
  ...contactEntries,
  ...contactLocationEntries,
  ...contactEntitiesEntries,
  ...notFoundEntries,
  ...articleEntries,
  ...listingEntries,
  ...jobListingEntries,
  ...postDetailEntries,
  ...jobDetailEntries,
  ...featureGridEntries,
  ...managementSystemEntries,
  ...jobShowcaseEntries,
  ...investorEntries,
];
