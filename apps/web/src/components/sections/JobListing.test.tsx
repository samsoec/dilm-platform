import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { JobListing } from "./JobListing";
import {
  filterJobs,
  jobFilterHref,
  parseJobFilter,
  type JobCardData,
} from "./jobFilter";

const job = (id: number, patch: Partial<JobCardData> = {}): JobCardData => ({
  id,
  href: `/career/job-${id}`,
  department: "Engineering",
  title: `Role ${id}`,
  summary: "Keep plants running.",
  jobType: "Full-time",
  jobTypeKey: "full-time",
  location: "Jakarta",
  ...patch,
});

const jobs = [
  job(1),
  job(2, { department: "Finance", title: "Accountant", location: "Surabaya" }),
  job(3, { jobType: "Contract", jobTypeKey: "contract" }),
  job(4),
  job(5),
];

const view = (patch: Partial<Parameters<typeof JobListing>[0]> = {}) =>
  render(
    <JobListing
      locale="en"
      path="/career"
      heading={<h2>Open</h2>}
      jobs={jobs}
      filters={{
        search: true,
        department: true,
        location: true,
        jobType: true,
      }}
      searchPlaceholder="Search"
      noMatch={{
        title: "Nothing here",
        description: "Try again",
        resetLabel: "Reset filters",
      }}
      noJobs={{ title: "No jobs", description: "Check back soon" }}
      pageSize={2}
      {...patch}
    />,
  );

beforeEach(() => {
  window.history.replaceState(null, "", "/career");
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

describe("filterJobs", () => {
  const all = { search: true, department: true, location: true, type: true };
  const empty = parseJobFilter("");

  it("combines search words with the filters", () => {
    expect(filterJobs(jobs, { ...empty, q: "account sura" }, all)).toHaveLength(
      1,
    );
    expect(filterJobs(jobs, { ...empty, type: "contract" }, all)).toHaveLength(
      1,
    );
    expect(
      filterJobs(jobs, { ...empty, department: "Finance" }, all),
    ).toHaveLength(1);
  });

  it("ignores a filter the block turns off", () => {
    expect(
      filterJobs(
        jobs,
        { ...empty, department: "Finance" },
        { ...all, department: false },
      ),
    ).toHaveLength(5);
  });

  it("round-trips the state through the URL", () => {
    const state = parseJobFilter("?q=a&department=B&page=3&page=x");
    expect(jobFilterHref("/career", state)).toBe(
      "/career?q=a&department=B&page=3",
    );
    expect(parseJobFilter("?page=-2").page).toBe(1);
  });
});

describe("JobListing", () => {
  it("pages the jobs and keeps the page in the URL", () => {
    view();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    fireEvent.click(screen.getAllByRole("link", { name: "3" })[0]!);
    expect(window.location.search).toBe("?page=3");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(1);
  });

  it("filters by department and resets the page", () => {
    window.history.replaceState(null, "", "/career?page=2");
    view();
    fireEvent.change(screen.getByLabelText("Department"), {
      target: { value: "Finance" },
    });
    expect(window.location.search).toBe("?department=Finance");
    expect(screen.getByText("Accountant")).toBeTruthy();
  });

  it("reads the filters from a shared link", () => {
    window.history.replaceState(null, "", "/career?q=accountant");
    view();
    expect(screen.getByText("Accountant")).toBeTruthy();
    expect(screen.queryByText("Role 1")).toBeNull();
  });

  it("types into search and shows the empty text", () => {
    view();
    act(() => {
      fireEvent.change(screen.getByRole("searchbox"), {
        target: { value: "zzz" },
      });
    });
    expect(window.location.search).toBe("?q=zzz");
    expect(screen.getByText("Nothing here")).toBeTruthy();
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("resets the filters from the no-match state", () => {
    view();
    act(() => {
      fireEvent.change(screen.getByRole("searchbox"), {
        target: { value: "zzz" },
      });
    });
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    });
    expect(window.location.search).toBe("");
    expect(screen.queryByText("Nothing here")).toBeNull();
    expect(screen.getByText("Role 1")).toBeTruthy();
  });

  it("shows the no-jobs state without filters or a button", () => {
    view({ jobs: [] });
    expect(screen.getByText("No jobs")).toBeTruthy();
    expect(screen.getByText("Check back soon")).toBeTruthy();
    expect(screen.queryByRole("search")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders nothing for the empty state without a title", () => {
    view({ jobs: [], noJobs: { title: "", description: "x" } });
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  });

  it("omits turned-off filters", () => {
    view({
      filters: {
        search: false,
        department: false,
        location: false,
        jobType: false,
      },
    });
    expect(screen.queryByRole("search")).toBeNull();
  });
});
