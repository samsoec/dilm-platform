import {
  CareerRejectedError,
  type CareerServices,
} from "@/forms/career/machine";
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

  it("requires the cover letter", () => {
    expect(checkApplication(request({ coverLetter: "  " })).coverLetter).toBe(
      "required",
    );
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
  const hooks = () => ({ onUploading: vi.fn(), onSending: vi.fn() });
  const signal = () => new AbortController().signal;

  it("presigns, uploads with progress, then applies without the cover letter", async () => {
    const presign = vi.fn<CareerServices["presign"]>(async () => ({
      status: "upload",
      upload: ticket,
    }));
    const upload = vi.fn(
      async (_job, _signal, progress: (n: number) => void) => {
        progress(50.4);
      },
    );
    const enqueue = vi.fn<CareerServices["enqueue"]>(async () => {});
    const progress = hooks();
    const outcome = await sendApplication(request(), progress, signal(), {
      presign,
      upload,
      enqueue,
    });
    expect(outcome).toEqual({ status: "received" });
    expect(progress.onUploading.mock.calls.map(([n]) => n)).toEqual([
      0, 50, 100,
    ]);
    expect(progress.onSending).toHaveBeenCalledOnce();
    expect(enqueue.mock.calls[0]![0]).toMatchObject({
      submissionId: ticket.submissionId,
      token: "t",
      contentType: "application/pdf",
    });
    expect(presign.mock.calls[0]![0]).toMatchObject({
      fields: { coverLetter: "Hello" },
    });
    expect(enqueue.mock.calls[0]![0]).toMatchObject({
      fields: { coverLetter: "Hello" },
    });
  });

  it("maps a rejection and a failed upload", async () => {
    const rejected = await sendApplication(request(), hooks(), signal(), {
      presign: async () => {
        throw new CareerRejectedError({ email: "invalidEmail" });
      },
      upload: vi.fn(),
      enqueue: vi.fn(),
    });
    expect(rejected).toEqual({
      status: "invalid",
      problems: { email: "invalidEmail" },
    });
    const failed = await sendApplication(request(), hooks(), signal(), {
      presign: async () => ({ status: "upload", upload: ticket }),
      upload: async () => {
        throw new Error("The upload failed.");
      },
      enqueue: vi.fn(),
    });
    expect(failed).toEqual({ status: "error" });
  });
});

describe("JobDetailSection", () => {
  const view = () =>
    render(<JobDetailSection block={block} context={context} />);

  it("renders the job body and the form copy from the block", () => {
    view();
    expect(screen.getByText("What You'll Do").closest("h3")).toBeTruthy();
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

  function fillAll() {
    const set = (name: string, value: string) =>
      fireEvent.change(document.querySelector(`[name="${name}"]`)!, {
        target: { value },
      });
    set("fullName", VALUES.fullName);
    set("email", VALUES.email);
    set("phone", VALUES.phone);
    set("coverLetter", VALUES.coverLetter);
    fireEvent.change(document.querySelector('[name="resume"]')!, {
      target: { files: [cv] },
    });
    fireEvent.click(document.querySelector('[name="consent"]')!);
  }

  const APPLY = { name: "Apply for This Position" };

  it("blocks submit when only the cover letter is empty", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    view();
    fillAll();
    fireEvent.change(document.querySelector('[name="coverLetter"]')!, {
      target: { value: "" },
    });
    fireEvent.click(screen.getByRole("button", APPLY));
    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen.getByLabelText("Cover Letter"),
      );
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("focuses the Upload File button when the resume is missing", async () => {
    view();
    fillAll();
    fireEvent.change(document.querySelector('[name="resume"]')!, {
      target: { files: [] },
    });
    fireEvent.click(screen.getByRole("button", APPLY));
    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: /Resume\/CV/ }),
      );
    });
    expect(document.activeElement?.getAttribute("aria-hidden")).toBeNull();
  });

  it("reaches success through presign", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ status: "received" }), { status: 200 }),
      ),
    );
    view();
    fillAll();
    fireEvent.click(screen.getByRole("button", APPLY));
    await waitFor(() => {
      expect(document.querySelector('[data-state="success"]')).toBeTruthy();
    });
  });

  it("aborts the request in flight when it unmounts", async () => {
    let seen: AbortSignal | null | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn((_path: string, init: RequestInit) => {
        seen = init.signal;
        return new Promise<Response>(() => {});
      }),
    );
    const { unmount } = view();
    fillAll();
    fireEvent.click(screen.getByRole("button", APPLY));
    await waitFor(() => expect(seen).toBeTruthy());
    expect(seen!.aborted).toBe(false);
    unmount();
    expect(seen!.aborted).toBe(true);
  });

  it("shows the CMS error instead of a form that cannot send", () => {
    render(
      <JobDetailSection
        block={block}
        context={{ ...context, record: { ...job.doc, id: undefined } } as never}
      />,
    );
    expect(screen.queryByRole("button", APPLY)).toBeNull();
    expect(screen.getByRole("alert").textContent).toBe(block.form.errorMessage);
  });

  it("has no accessibility violations", async () => {
    const { container } = view();
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });
});
