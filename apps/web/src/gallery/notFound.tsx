import { NotFoundSection } from "@/components/NotFoundBody";
import { messages } from "@/content/fixtures/duniakimia.en";

import type { GalleryEntry } from "./registry";

export const notFoundEntries: GalleryEntry[] = [
  {
    id: "404/not-found/content",
    frame: "full",
    render: () => <NotFoundSection message={messages.notFound} locale="en" />,
  },
];
