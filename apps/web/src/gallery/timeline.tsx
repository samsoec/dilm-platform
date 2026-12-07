import type { TimelineBlock } from "@dilm/shared-types";

import { Timeline } from "@/components/sections/Timeline";

import type { GalleryEntry } from "./registry";

const SHAREHOLDER =
  "Change of major shareholder : PT Freeport Indonesia 66.02% and Mitsubishi Materials Corporation 33.98%";
const CAPABILITIES =
  "Continued to develop our capabilities while strengthening relationships across the industries and markets we serve.";

export const journey: TimelineBlock = {
  blockType: "timeline",
  variant: "detailed",
  heading: { align: "center" },
  banner: {
    eyebrow: "WHAT'S NEXT",
    title: "Building the Next Chapter",
    description:
      "Building on decades of experience, we continue to strengthen our capabilities, expand our reach, and create greater value for our customers and the industries we serve.",
    periodLabel: "2026 - Beyond",
  },
  entries: [
    {
      year: "2025",
      title: "Strengthening Our Foundation for the Future",
      description:
        "Focused on building a stronger foundation for sustainable growth while responding to changing customer and industry needs.",
      events: [
        { dateLabel: "30 june 2025", description: SHAREHOLDER },
        { dateLabel: "30 june 2025", description: CAPABILITIES },
      ],
    },
    {
      year: "2024",
      title: "Expanding Capabilities and Market Reach",
      description: CAPABILITIES,
      events: [
        { dateLabel: "30 june 2024", description: CAPABILITIES },
        { dateLabel: "30 june 2024", description: SHAREHOLDER },
      ],
    },
    {
      year: "2023",
      title: "Building Stronger Partnerships",
      description:
        "Focused on deepening customer relationships and creating greater value through reliable products, services, and industry support.",
      events: [
        { dateLabel: "30 june 2023", description: SHAREHOLDER },
        { dateLabel: "30 june 2023", description: CAPABILITIES },
        { dateLabel: "30 june 2023", description: SHAREHOLDER },
      ],
    },
  ],
};

export const timelineEntries: GalleryEntry[] = [
  {
    id: "about-us-journey/journey/our-journey-timeline",
    frame: "full",
    render: () => <Timeline block={journey} />,
  },
];
