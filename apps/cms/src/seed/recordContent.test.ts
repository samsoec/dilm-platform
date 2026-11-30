import { describe, expect, it } from "vitest";

import { POSTS } from "./recordContent";

describe("seeded publication posts", () => {
  it("give each Figma card the photo exported from it", () => {
    const cards = POSTS.filter(({ image }) =>
      image?.startsWith("publication-card-"),
    );

    expect(
      Object.fromEntries(cards.map(({ title, image }) => [image, title])),
    ).toEqual({
      "publication-card-1": "DILM Partners with Global Tech Innovators",
      "publication-card-2": "Annual DILM Leadership Summit 2026",
      "publication-card-3": "DILM Launches Renewable Energy Initiative",
      "publication-card-4": "DILM Reports Record Quarterly Profits",
      "publication-card-5": "Community Outreach Program Expands",
      "publication-card-6":
        "Water Conservation Efforts Achieve Major Milestone",
      "publication-card-7": "DILM Introduces Advanced AI Systems",
      "publication-card-8": "DILM Hosts Annual Innovation Hackathon",
      "publication-card-9": "Carbon Neutrality Goal Set for 2040",
      "publication-card-10": "New Global Headquarters Opens",
    });
  });

  it("give the highlighted and detail stories their own photos", () => {
    const image = (role: string) =>
      POSTS.find((post) => post.role === role)?.image;

    expect(image("featured")).toBe("publication-featured");
    expect(image("detail")).toBe("publication-detail-lead");
  });
});
