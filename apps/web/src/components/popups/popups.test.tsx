import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { popupEntries } from "@/gallery/popups";

import { CertificateDialog } from "./PopupCertificate";
import { PopupCookies } from "./PopupCookies";

afterEach(cleanup);

const IMAGES = [1, 2, 3, 4].map((at) => ({
  photo: null,
  label: `Certificate ${at}`,
}));

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <CertificateDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Certificates"
        images={IMAGES}
        closeLabel="Close"
        previousLabel="Previous"
        nextLabel="Next"
      />
    </>
  );
}

function openDialog() {
  render(<Harness />);
  const trigger = screen.getByRole("button", { name: "Open" });
  trigger.focus();
  fireEvent.click(trigger);
  return trigger;
}

describe("CertificateDialog", () => {
  it("moves focus into the dialog", () => {
    openDialog();
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Close" }),
    );
  });

  it("keeps focus inside on Tab and Shift+Tab", () => {
    openDialog();
    const dialog = screen.getByRole("dialog");
    const close = screen.getByRole("button", { name: "Close" });
    const next = screen.getByRole("button", { name: "Next" });
    next.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(next);
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("closes on Escape and returns focus to the trigger", () => {
    const trigger = openDialog();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("starts from the first certificate each time it opens", () => {
    const trigger = openDialog();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(trigger);
    expect(
      screen
        .getByRole("button", { name: "Certificate 1" })
        .getAttribute("aria-current"),
    ).toBe("true");
  });

  it("steps through the certificates and wraps around", () => {
    openDialog();
    const first = screen.getByRole("button", { name: "Certificate 1" });
    expect(first.getAttribute("aria-current")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(
      screen
        .getByRole("button", { name: "Certificate 4" })
        .getAttribute("aria-current"),
    ).toBe("true");
  });
});

describe("PopupCookies", () => {
  it("offers accept and reject", () => {
    let accepted = false;
    render(
      <PopupCookies
        title="We Value Your Privacy"
        description="Text"
        acceptLabel="Accept All"
        rejectLabel="Reject"
        onAccept={() => (accepted = true)}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Accept All" }));
    expect(accepted).toBe(true);
    expect(screen.getByRole("button", { name: "Reject" })).toBeTruthy();
  });
});

describe("popup gallery", () => {
  it("has an entry per state", () => {
    expect(popupEntries.map((entry) => entry.id)).toEqual([
      "components/popup-certificate/desktop",
      "components/popup-certificate/mobile",
      "shell/popup-cookies",
    ]);
  });
});
