// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { consentMissingMessage } from "../../../blocks/consentForm";
import { ValidationSummary } from "../publish/PublishConfirmations";
import { RefusalBanner } from "./RefusalBanner";

const world = vi.hoisted(() => ({ locale: "id" }));

vi.mock("@payloadcms/ui", () => ({
  useLocale: () => ({ code: world.locale }),
  useConfig: () => ({ config: {} }),
  useModal: () => ({ openModal: vi.fn() }),
  Button: ({
    children,
    onClick,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
  }) => (
    <button onClick={onClick} type="button">
      {children}
    </button>
  ),
}));

const message =
  "Rows can only be added, removed or reordered in English (layout). Switch the content language to EN. If English was just changed, reload the page to continue.";

const original = window.fetch;

afterEach(() => {
  cleanup();
  window.fetch = original;
});

function stub(...responses: Response[]) {
  const queue = [...responses];
  window.fetch = vi.fn(async () => queue.shift()!) as typeof fetch;
}

describe("RefusalBanner", () => {
  it("shows a refused structure save and clears on a later good save", async () => {
    stub(
      new Response(JSON.stringify({ errors: [{ message }] }), { status: 400 }),
      new Response("{}", { status: 200 }),
    );
    render(<RefusalBanner />);
    await act(() => window.fetch("/api/pages/1", { method: "PATCH" }));
    expect(
      (await screen.findByText(/Rows can only be added/)).textContent,
    ).toContain("Switch the content language to EN");
    await act(() => window.fetch("/api/pages/1", { method: "PATCH" }));
    await waitFor(() => expect(screen.queryByText(/Rows can only/)).toBeNull());
  });

  it("ignores reads and other errors, and can be dismissed", async () => {
    stub(
      new Response(JSON.stringify({ errors: [{ message: "Other" }] }), {
        status: 400,
      }),
      new Response(JSON.stringify({ errors: [{ message }] }), { status: 400 }),
    );
    const user = userEvent.setup();
    render(<RefusalBanner />);
    await act(() => window.fetch("/api/pages/1", { method: "PATCH" }));
    expect(screen.queryByText(/Rows can only/)).toBeNull();
    await act(() => window.fetch("/api/pages/1", { method: "PATCH" }));
    await user.click(await screen.findByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText(/Rows can only/)).toBeNull();
  });

  it("clears when the language changes", async () => {
    stub(
      new Response(JSON.stringify({ errors: [{ message }] }), { status: 400 }),
    );
    const view = render(<RefusalBanner />);
    await act(() => window.fetch("/api/pages/1", { method: "PATCH" }));
    await screen.findByText(/Rows can only/);
    world.locale = "en";
    view.rerender(<RefusalBanner />);
    await waitFor(() => expect(screen.queryByText(/Rows can only/)).toBeNull());
    world.locale = "id";
  });

  it("restores fetch only when the wrapper is still in place", () => {
    const view = render(<RefusalBanner />);
    const other = vi.fn() as unknown as typeof fetch;
    window.fetch = other;
    view.unmount();
    expect(window.fetch).toBe(other);
  });
});

describe("ValidationSummary", () => {
  const problems = [
    {
      path: "layout.0.form.consentText",
      label: "Consent",
      message: consentMissingMessage(["id"]),
    },
  ];

  it("offers the Indonesian action and calls the handler", async () => {
    const open = vi.fn();
    render(<ValidationSummary onOpenIndonesian={open} problems={problems} />);
    await userEvent
      .setup()
      .click(
        screen.getByRole("button", { name: "Save draft and open Indonesian" }),
      );
    expect(open).toHaveBeenCalledOnce();
  });

  it("shows no action without a handler", () => {
    render(<ValidationSummary problems={problems} />);
    expect(
      screen.queryByRole("button", { name: "Save draft and open Indonesian" }),
    ).toBeNull();
  });
});
