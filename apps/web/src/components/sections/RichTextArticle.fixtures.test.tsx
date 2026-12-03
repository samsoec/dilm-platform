import type { RichTextBlock } from "@dilm/shared-types";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { savedSites } from "../../content/fixtures";
import { RichTextArticle, tocItems } from "./RichTextArticle";

afterEach(cleanup);

const cases = savedSites.flatMap((site) => {
  const route = site.routes.find(
    (entry) => entry.path === "/terms-and-conditions",
  );
  const block = (route?.layout as { blockType: string }[] | undefined)?.find(
    (entry) => entry.blockType === "richText",
  ) as RichTextBlock | undefined;
  return [[`${site.layout.tenant}.${site.layout.locale}`, block] as const];
});

describe("terms and conditions table of contents from the fixtures", () => {
  it.each(cases)("%s links every entry to its heading", (_name, block) => {
    expect(block).toBeDefined();
    const entries = tocItems(block!);
    expect(entries.length).toBeGreaterThan(0);
    const { container } = render(<RichTextArticle block={block!} />);
    const links = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href")?.startsWith("#"));
    expect(links).toHaveLength(entries.length);
    links.forEach((link, index) => {
      const entry = entries[index]!;
      expect(link.getAttribute("href")).toBe(`#${entry.anchor}`);
      expect(link.getAttribute("tabindex")).not.toBe("-1");
      const heading = container.querySelector(`[id="${entry.anchor}"]`);
      expect(heading, entry.anchor).not.toBeNull();
      expect(heading!.textContent?.trim()).toBe(entry.text);
    });
  });
});
