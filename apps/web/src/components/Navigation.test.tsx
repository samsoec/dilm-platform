import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { navigationEntries } from "@/gallery/navigation";

import { Breadcrumb } from "./Breadcrumb";
import { FaqItem } from "./Faq";
import { LanguageSwitch, switchLocaleHref } from "./LanguageSwitch";
import { NavListItem } from "./NavListItem";
import { GAP, Pagination, pageSlots } from "./Pagination";
import { Switch } from "./Switch";
import { Tabs } from "./Tabs";

afterEach(cleanup);

describe("Breadcrumb", () => {
  it("links the parents and marks the current page", () => {
    render(
      <Breadcrumb
        locale="id"
        items={[{ label: "Products", href: "/products" }, { label: "Acid" }]}
      />,
    );
    expect(screen.getByRole("link").getAttribute("href")).toBe("/id/products");
    expect(
      screen.getByText("Acid").closest("[aria-current=page]"),
    ).not.toBeNull();
  });
});

describe("pageSlots", () => {
  it.each([
    [1, 3, [1, 2, 3]],
    [1, 10, [1, 2, 3, GAP, 10]],
    [3, 10, [1, GAP, 3, GAP, 10]],
    [9, 10, [1, GAP, 8, 9, 10]],
  ])("page %i of %i", (current, total, expected) => {
    expect(pageSlots(current, total)).toEqual(expected);
  });
});

describe("Pagination", () => {
  const hrefForPage = (page: number) => `/news?page=${page}`;

  it("announces the current page and links its neighbours", () => {
    render(
      <Pagination
        locale="en"
        current={2}
        total={10}
        hrefForPage={hrefForPage}
      />,
    );
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("2");
    expect(
      screen.getByRole("link", { name: "Next page" }).getAttribute("href"),
    ).toBe("/en/news?page=3");
  });

  it("disables the arrow that leads nowhere", () => {
    render(
      <Pagination
        locale="en"
        current={1}
        total={2}
        hrefForPage={hrefForPage}
      />,
    );
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Previous page" })
        .disabled,
    ).toBe(true);
  });

  it("renders nothing for a single page", () => {
    const { container } = render(
      <Pagination
        locale="en"
        current={1}
        total={1}
        hrefForPage={hrefForPage}
      />,
    );
    expect(container.innerHTML).toBe("");
  });
});

describe("Tabs", () => {
  it("selects by click and arrow keys", () => {
    const onSelect = vi.fn();
    render(
      <Tabs
        idBase="t"
        label="Sections"
        onSelect={onSelect}
        tabs={[
          { id: "a", label: "A" },
          { id: "b", label: "B" },
        ]}
      />,
    );
    const [first, second] = screen.getAllByRole("tab");
    fireEvent.keyDown(first!, { key: "ArrowLeft" });
    expect(second!.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(second);
    fireEvent.click(first!);
    expect(first!.getAttribute("aria-selected")).toBe("true");
    expect(onSelect.mock.calls).toEqual([["b"], ["a"]]);
  });
});

describe("Tabs keyboard access", () => {
  const tabs = [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
  ];

  it("stays reachable when the selected id matches no tab", () => {
    render(<Tabs idBase="t" label="Sections" tabs={tabs} selectedId="z" />);
    expect(screen.getAllByRole("tab").map((tab) => tab.tabIndex)).toEqual([
      0, -1,
    ]);
  });

  it.each([{ altKey: true }, { metaKey: true }])(
    "leaves browser shortcuts alone (%o)",
    (modifier) => {
      const onSelect = vi.fn();
      render(
        <Tabs idBase="t" label="Sections" tabs={tabs} onSelect={onSelect} />,
      );
      const first = screen.getAllByRole("tab")[0]!;
      expect(fireEvent.keyDown(first, { key: "ArrowLeft", ...modifier })).toBe(
        true,
      );
      expect(onSelect).not.toHaveBeenCalled();
    },
  );
});

describe("FaqItem", () => {
  it("toggles aria-expanded and the answer", () => {
    render(<FaqItem title="Why?">Because.</FaqItem>);
    const button = screen.getByRole("button", { name: "Why?" });
    const panel = document.getElementById(
      button.getAttribute("aria-controls")!,
    )!;
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(panel.className).toContain("invisible");
    expect(panel.className).toContain("--motion-crossfade-duration");
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(panel.className).not.toContain("invisible");
  });
});

describe("Switch", () => {
  it("flips and reports its state", () => {
    const onChange = vi.fn();
    render(<Switch label="Cookies" onCheckedChange={onChange} />);
    const control = screen.getByRole("switch", { name: "Cookies" });
    fireEvent.click(control);
    expect(control.getAttribute("aria-checked")).toBe("true");
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("NavListItem", () => {
  it("links within the locale and marks the current page", () => {
    render(
      <NavListItem locale="en" href="/career" current>
        Career
      </NavListItem>,
    );
    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe("/en/career");
    expect(link.getAttribute("aria-current")).toBe("page");
  });
});

describe("LanguageSwitch", () => {
  it.each([
    ["/", "id", "/id"],
    ["/en", "id", "/id"],
    ["/en/career/driver", "id", "/id/career/driver"],
    ["career", "en", "/en/career"],
  ] as const)("maps %s to %s", (path, locale, expected) => {
    expect(switchLocaleHref(path, locale)).toBe(expected);
  });

  it("uses the other locale's own slug when it is given", () => {
    render(
      <LanguageSwitch
        locale="en"
        path="/en/about-us/overview"
        alternates={{ id: "/tentang-kami/ikhtisar" }}
      />,
    );
    expect(screen.getByRole("link", { name: "id" }).getAttribute("href")).toBe(
      "/id/tentang-kami/ikhtisar",
    );
    expect(screen.getByRole("link", { name: "en" }).getAttribute("href")).toBe(
      "/en/about-us/overview",
    );
  });

  it("links the same page in the other locale", () => {
    render(<LanguageSwitch locale="en" path="/en/career" />);
    expect(screen.getByRole("link", { name: "id" }).getAttribute("href")).toBe(
      "/id/career",
    );
    expect(
      screen.getByRole("link", { name: "en" }).getAttribute("aria-current"),
    ).toBe("true");
  });
});

describe("gallery", () => {
  it("renders every navigation entry", () => {
    for (const entry of navigationEntries) {
      const { container } = render(<>{entry.render()}</>);
      expect(container.firstChild).not.toBeNull();
      cleanup();
    }
  });
});
