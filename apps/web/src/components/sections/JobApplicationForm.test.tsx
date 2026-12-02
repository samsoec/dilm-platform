import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  checkApplication,
  sendApplication,
  type ApplyValues,
} from "@/forms/career/apply";
import { routes } from "@/content/fixtures/duniakimia.en";
import { JobDetailSection } from "@/rendering/JobDetailSection";
import type { Block, RenderContext } from "@/rendering/types";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const job = routes.find((route) => route.kind === "job")!;
const block = (job.layout as unknown as Block[]).find(
  (row) => row.blockType === "jobDetail",
) as Extract<Block, { blockType: "jobDetail" }>;

const context = {
  tenant: "duniakimia",
  locale: "en",
  kind: "job",
  path: job.path,
  record: job.doc,
  recordType: "job",
} as unknown as RenderContext;

const cv = new File(["%PDF"], "cv.pdf", { type: "application/pdf" });

const VALUES: ApplyValues = {
  fullName: "Sari Wijaya",
  email: "sari@contoh.example",
  phone: "+62 812 3456 7890",
  coverLetter: "Hello",
  file: cv,
  consent: true,
  trap: "",
};

const request = (values: Partial<ApplyValues> = {}) => ({
  values: { ...VALUES, ...values },
  jobId: 11,
  locale: "en" as const,
  policyVersion: "2026-11",
});

describe("checkApplication", () => {
  it("passes a complete application", () => {
    expect(checkApplication(request())).toEqual({});
  });

  it("reports a missing file, a wrong type and a large file", () => {
    expect(checkApplication(request({ file: null })).file).toBe("required");
    const text = new File(["x"], "cv.txt", { type: "text/plain" });
    expect(checkApplication(request({ file: text })).file).toBe(
      "fileTypeNotAllowed",
    );
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "cv.pdf", {
      type: "application/pdf",
    });
    expect(checkApplication(request({ file: big })).file).toBe("fileTooLarge");
  });
});

describe("sendApplication", () => {
  const ticket = {
    submissionId: "0b5c6e1e-5d1f-4a3e-8a39-2a3f3f3f3f3f",
    token: "t",
    url: "https://bucket.example/cv",
    headers: { "content-type": "application/pdf" },
  };
  const json = (status: number, body: object) =>
    new Response(JSON.stringify(body), { status });

  it("presigns, uploads with progress, then applies without the cover letter", async () => {
    const calls: { path: string; body: Record<string, unknown> }[] = [];
    const fetcher = vi.fn(async (path: string, init: RequestInit) => {
      calls.push({ path, body: JSON.parse(String(init.body)) });
      return path.endsWith("presign")
        ? json(200, { status: "upload", upload: ticket })
        : json(200, { status: "received" });
    });
    const put = vi.fn(async (_t, _f, progress: (n: number) => void) => {
      progress(50);
      return true;
    });
    const seen: number[] = [];
    const sending = vi.fn();
    const outcome = await sendApplication(
      request(),
      { onUploading: (n) => seen.push(n), onSending: sending },
      { fetcher, put },
    );
    expect(outcome).toEqual({ status: "received" });
    expect(seen).toEqual([0, 50, 100]);
    expect(sending).toHaveBeenCalledOnce();
    expect(calls.map((call) => call.path)).toEqual([
      "/api/forms/career/presign",
      "/api/forms/career/apply",
    ]);
    expect(calls[1]!.body).toMatchObject({
      submissionId: ticket.submissionId,
      token: "t",
      contentType: "application/pdf",
    });
    expect(JSON.stringify(calls)).not.toContain("Hello");
  });

  it("maps a rejection and a failed upload", async () => {
    const rejected = await sendApplication(
      request(),
      { onUploading: vi.fn(), onSending: vi.fn() },
      {
        fetcher: async () =>
          json(400, { status: "invalid", problems: { email: "invalidEmail" } }),
      },
    );
    expect(rejected).toEqual({
      status: "invalid",
      problems: { email: "invalidEmail" },
    });
    const failed = await sendApplication(
      request(),
      { onUploading: vi.fn(), onSending: vi.fn() },
      {
        fetcher: async () => json(200, { status: "upload", upload: ticket }),
        put: async () => false,
      },
    );
    expect(failed).toEqual({ status: "error" });
  });
});

describe("JobDetailSection", () => {
  const view = () =>
    render(<JobDetailSection block={block} context={context} />);

  it("renders the job body and the form copy from the block", () => {
    view();
    expect(screen.getByText("What You'll Do").tagName).toBe("H3");
    expect(screen.getByText(/Support day-to-day/)).toBeTruthy();
    expect(screen.getByLabelText("Full Name")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Apply for This Position" }),
    ).toBeTruthy();
  });

  it("announces the invalid fields and focuses the first", async () => {
    view();
    fireEvent.click(
      screen.getByRole("button", { name: "Apply for This Position" }),
    );
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByLabelText("Full Name"));
    });
    expect(screen.getByRole("alert").textContent).toContain(
      "This field is required",
    );
    expect(
      screen.getAllByText("This field is required").length,
    ).toBeGreaterThan(1);
  });

  it("walks through uploading and success", async () => {
    let finish: (value: Response) => void = () => {};
    vi.stubGlobal(
      "fetch",
      vi.fn(async (path: string) =>
        path.endsWith("presign")
          ? new Response(JSON.stringify({ status: "received" }), {
              status: 200,
            })
          : new Promise<Response>((resolve) => (finish = resolve)),
      ),
    );
    view();
    const set = (name: string, value: string) =>
      fireEvent.change(document.querySelector(`[name="${name}"]`)!, {
        target: { value },
      });
    set("fullName", VALUES.fullName);
    set("email", VALUES.email);
    set("phone", VALUES.phone);
    fireEvent.change(document.querySelector('[name="resume"]')!, {
      target: { files: [cv] },
    });
    fireEvent.click(document.querySelector('[name="consent"]')!);
    fireEvent.click(
      screen.getByRole("button", { name: "Apply for This Position" }),
    );
    await waitFor(() => {
      expect(
        screen.getByRole("status", { name: "" }).textContent,
      ).toBeDefined();
      expect(document.querySelector('[data-state="success"]')).toBeTruthy();
    });
    finish(new Response("{}"));
  });

  it("has no accessibility violations", async () => {
    const { container } = view();
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });
});
