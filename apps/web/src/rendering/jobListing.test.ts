import type { Job } from "@dilm/shared-types";
import { describe, expect, it } from "vitest";

import { jobCards } from "./jobListing";

const job = (patch: Partial<Job>) =>
  ({ id: 1, title: "Engineer", path: "/career/engineer", ...patch }) as Job;

describe("jobCards", () => {
  it("labels the job type in the page language", () => {
    const [card] = jobCards([job({ jobType: "full-time" })], "id");
    expect(card?.jobType).toBe("Penuh waktu");
    expect(card?.jobTypeKey).toBe("full-time");
  });

  it("skips jobs without an address and blanks missing fields", () => {
    const cards = jobCards([job({ path: null }), job({ id: 2 })], "en");
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({
      department: "",
      location: "",
      jobType: "",
    });
  });
});
