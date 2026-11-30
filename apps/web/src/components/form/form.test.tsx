import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { formEntries } from "@/gallery/forms";

import { ConsentCheckbox } from "./Checkbox";
import { FileField } from "./FileField";
import { SearchField, SelectField, TextArea, TextField } from "./fields";

afterEach(cleanup);

const copy = { label: "Email", helper: "Work address", error: "Required" };

function describedText(control: Element) {
  return (control.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent);
}

describe("form controls", () => {
  it.each([
    ["text field", <TextField key="t" {...copy} />, "textbox"],
    ["textarea", <TextArea key="a" {...copy} />, "textbox"],
    ["search field", <SearchField key="s" {...copy} />, "searchbox"],
    [
      "select",
      <SelectField key="e" {...copy} options={[]} placeholder="Pick" />,
      "combobox",
    ],
    ["consent checkbox", <ConsentCheckbox key="c" {...copy} />, "checkbox"],
  ])("names and describes the %s", (_, element, role) => {
    render(element);
    const control = screen.getByRole(role, { name: "Email" });
    expect(describedText(control)).toEqual(["Work address", "Required"]);
    expect(control.getAttribute("aria-invalid")).toBe("true");
  });

  it("keeps an outside description and marks nothing invalid without error", () => {
    render(
      <>
        <p id="outside">Outside</p>
        <TextField label="Email" aria-describedby="outside" />
      </>,
    );
    const control = screen.getByRole("textbox");
    expect(describedText(control)).toEqual(["Outside"]);
    expect(control.hasAttribute("aria-invalid")).toBe(false);
  });

  it("starts a select on its placeholder", () => {
    render(
      <SelectField
        label="Topic"
        placeholder="Pick"
        options={[{ value: "a", label: "A" }]}
      />,
    );
    expect(screen.getByRole<HTMLSelectElement>("combobox").value).toBe("");
  });

  it("toggles consent from its text", () => {
    render(<ConsentCheckbox label="I agree" />);
    fireEvent.click(screen.getByText("I agree"));
    expect(screen.getByRole<HTMLInputElement>("checkbox").checked).toBe(true);
  });

  it("opens the file picker from the upload button and shows the file", () => {
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <FileField
          label="Resume"
          placeholder="Upload your resume"
          actionLabel="Upload File"
          error="Required"
          onChange={onChange}
        />
      </form>,
    );
    const input = container.querySelector<HTMLInputElement>("[type=file]")!;
    const picker = vi.spyOn(input, "click");
    const button = screen.getByRole("button", { name: "Resume Upload File" });
    expect(describedText(button)).toEqual(["Upload your resume", "Required"]);
    fireEvent.click(button);
    expect(picker).toHaveBeenCalled();
    fireEvent.change(input, {
      target: { files: [new File(["x"], "cv.pdf")] },
    });
    expect(onChange).toHaveBeenCalled();
    expect(describedText(button)).toEqual(["cv.pdf", "Required"]);
    fireEvent.reset(container.querySelector("form")!);
    expect(describedText(button)).toEqual(["Upload your resume", "Required"]);
    expect(screen.getByPlaceholderText<HTMLInputElement>(/resume/).value).toBe(
      "",
    );
  });

  it("forgets a file the caller rejects", () => {
    const { container } = render(
      <FileField
        label="Resume"
        placeholder="Upload your resume"
        actionLabel="Upload File"
        onChange={(event) => {
          Object.defineProperty(event.target, "files", {
            configurable: true,
            value: [],
          });
        }}
      />,
    );
    fireEvent.change(container.querySelector("[type=file]")!, {
      target: { files: [new File(["x"], "big.pdf")] },
    });
    expect(describedText(screen.getByRole("button"))).toEqual([
      "Upload your resume",
    ]);
  });

  it.each(formEntries.map((entry) => [entry.id, entry] as const))(
    "%s has no serious axe violation",
    async (_, entry) => {
      const { container } = render(entry.render());
      const results = await axe.run(container, {
        rules: { "color-contrast": { enabled: false } },
      });
      expect(
        results.violations
          .filter(({ impact }) => impact === "serious" || impact === "critical")
          .map(({ id }) => id),
      ).toEqual([]);
    },
  );
});
