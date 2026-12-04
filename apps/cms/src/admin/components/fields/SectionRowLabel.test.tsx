// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SectionRowLabel } from "./SectionRowLabel";

const world = vi.hoisted(() => ({
  openModal: vi.fn(),
  removeFieldRow: vi.fn(),
  setModified: vi.fn(),
  onConfirm: undefined as undefined | (() => void),
}));

vi.mock("@payloadcms/ui", () => ({
  useRowLabel: () => ({
    data: { blockType: "hero" },
    path: "layout.1",
    rowNumber: 1,
  }),
  useFormFields: (select: (state: [Record<string, unknown>]) => unknown) =>
    select([{ layout: { rows: [{}, {}, {}] } }]),
  useForm: () => ({
    moveFieldRow: vi.fn(),
    removeFieldRow: world.removeFieldRow,
    dispatchFields: vi.fn(),
    setModified: world.setModified,
  }),
  useModal: () => ({ openModal: world.openModal }),
  useConfig: () => ({ config: {} }),
  useLocale: () => ({ code: "en" }),
}));

vi.mock("../kit/ConfirmDialog", () => ({
  ConfirmDialog: ({ onConfirm }: { onConfirm: () => void }) => {
    world.onConfirm = onConfirm;
    return null;
  },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("SectionRowLabel", () => {
  it("opens the menu by mouse and asks before removing a row", async () => {
    const user = userEvent.setup();
    render(
      <div onClick={() => world.openModal("collapse")}>
        <SectionRowLabel name="Hero" slug="hero" />
      </div>,
    );
    await user.click(
      screen.getByRole("button", { name: /Section menu for Hero/ }),
    );
    await user.click(screen.getByRole("button", { name: /Remove/ }));
    expect(world.openModal).toHaveBeenCalledTimes(1);
    expect(world.openModal).toHaveBeenCalledWith("remove-section-layout.1");
    expect(world.removeFieldRow).not.toHaveBeenCalled();
    world.onConfirm?.();
    expect(world.removeFieldRow).toHaveBeenCalledWith({
      path: "layout",
      rowIndex: 1,
    });
  });

  it("keeps the keyboard handle as a focusable button", () => {
    render(<SectionRowLabel name="Hero" slug="hero" />);
    expect(
      screen.getByRole("button", { name: /Move Hero, position 2 of 3/ }),
    ).toBeTruthy();
  });
});
