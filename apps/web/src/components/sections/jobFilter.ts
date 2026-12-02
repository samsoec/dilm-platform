export type JobCardData = {
  id: number;
  href: string;
  department: string;
  title: string;
  summary: string;
  jobType: string;
  jobTypeKey: string;
  location: string;
};

export type JobFilterState = {
  q: string;
  department: string;
  location: string;
  type: string;
  page: number;
};

export const EMPTY_JOB_FILTER: JobFilterState = {
  q: "",
  department: "",
  location: "",
  type: "",
  page: 1,
};

export function parseJobFilter(search: string): JobFilterState {
  const params = new URLSearchParams(search);
  const page = Number.parseInt(params.get("page") ?? "", 10);
  return {
    q: params.get("q") ?? "",
    department: params.get("department") ?? "",
    location: params.get("location") ?? "",
    type: params.get("type") ?? "",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

export function jobFilterSearch(state: JobFilterState): string {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.department) params.set("department", state.department);
  if (state.location) params.set("location", state.location);
  if (state.type) params.set("type", state.type);
  if (state.page > 1) params.set("page", String(state.page));
  return params.toString();
}

export function jobFilterHref(path: string, state: JobFilterState): string {
  const search = jobFilterSearch(state);
  return search ? `${path}?${search}` : path;
}

export function filterJobs(
  jobs: JobCardData[],
  state: JobFilterState,
  enabled: {
    search: boolean;
    department: boolean;
    location: boolean;
    type: boolean;
  },
): JobCardData[] {
  const words = enabled.search
    ? state.q.toLowerCase().split(/\s+/).filter(Boolean)
    : [];
  return jobs.filter((job) => {
    if (
      enabled.department &&
      state.department &&
      job.department !== state.department
    ) {
      return false;
    }
    if (enabled.location && state.location && job.location !== state.location) {
      return false;
    }
    if (enabled.type && state.type && job.jobTypeKey !== state.type) {
      return false;
    }
    const haystack =
      `${job.title} ${job.summary} ${job.department} ${job.location} ${job.jobType}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

export function distinct(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function pageCountOf(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
}
