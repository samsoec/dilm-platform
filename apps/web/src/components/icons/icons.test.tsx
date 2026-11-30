import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { iconEntries, icons } from "@/gallery/icons";

import { ArrowRightIcon, WhatsappIcon } from ".";

const names = Object.keys(icons);

describe("icons", () => {
  it("lists all 45 icons in the gallery under their pack ids", () => {
    expect(names).toHaveLength(45);
    expect(new Set(Object.values(icons)).size).toBe(45);
    expect(iconEntries.map((entry) => entry.id)).toEqual(
      names.map((name) => `components/icon/${name}`),
    );
  });

  it.each(names.filter((name) => name !== "whatsapp"))(
    "%s takes the surrounding text colour",
    (name) => {
      const Component = icons[name]!;
      const { container } = render(<Component />);
      const svg = container.querySelector("svg")!;
      expect(svg.getAttribute("fill")).toBe("currentColor");
      expect(svg.querySelector("path")).not.toBeNull();
      expect(svg.querySelector("[fill], [stroke]")).toBeNull();
    },
  );

  it("is 24px and hidden from assistive tech by default", () => {
    const { container } = render(<ArrowRightIcon />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("width")).toBe("24");
    expect(svg.getAttribute("height")).toBe("24");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.hasAttribute("role")).toBe(false);
  });

  it("is sized and named by props", () => {
    const { getByRole } = render(
      <ArrowRightIcon size={16} label="Next" className="text-icon-brand" />,
    );
    const svg = getByRole("img", { name: "Next" });
    expect(svg.getAttribute("width")).toBe("16");
    expect(svg.getAttribute("height")).toBe("16");
    expect(svg.hasAttribute("aria-hidden")).toBe(false);
    expect(svg.getAttribute("class")).toBe("shrink-0 text-icon-brand");
  });

  it("gives each WhatsApp icon its own gradients", () => {
    const { container } = render(
      <>
        <WhatsappIcon />
        <WhatsappIcon />
      </>,
    );
    const ids = [...container.querySelectorAll("linearGradient")].map(
      (gradient) => gradient.id,
    );
    expect(new Set(ids).size).toBe(4);
    for (const path of container.querySelectorAll('path[fill^="url("]')) {
      const id = path.getAttribute("fill")!.slice(5, -1);
      expect(path.closest("svg")!.querySelector(`[id="${id}"]`)).not.toBeNull();
    }
  });
});
