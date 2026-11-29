import { expect, test, type Page } from "@playwright/test";

import { layoutProblems } from "../design-check/browser";

async function overflowOf(page: Page, body: string) {
  await page.setViewportSize({ width: 768, height: 600 });
  await page.setContent(`<body style="margin:0">${body}</body>`);
  const problems = await page.locator("body > *").evaluate(layoutProblems);
  return problems.overflow;
}

const wideRow = `<div style="display:flex;justify-content:flex-end;width:1200px">
  <span>Far right text</span><button>Send</button>
</div>`;

for (const overflow of ["hidden", "clip"]) {
  test(`reports text and controls cut off by overflow ${overflow}`, async ({
    page,
  }) => {
    const found = await overflowOf(
      page,
      `<section style="overflow:${overflow}">${wideRow}</section>`,
    );
    expect(found.join("\n")).toMatch(/<span> "Far right text" is cut off/);
    expect(found.join("\n")).toMatch(/<button> "Send" is cut off/);
  });
}

test("reports text cut off below a fixed height", async ({ page }) => {
  const found = await overflowOf(
    page,
    `<section style="overflow:hidden;height:20px"><p style="margin:40px 0">Lost</p></section>`,
  );
  expect(found.join("\n")).toMatch(/"Lost" is cut off/);
});

for (const overflow of ["auto", "scroll"]) {
  test(`accepts content in an overflow ${overflow} strip`, async ({ page }) => {
    const found = await overflowOf(
      page,
      `<section style="overflow:hidden"><div style="overflow-x:${overflow}">${wideRow}</div></section>`,
    );
    expect(found).toEqual([]);
  });
}

test("accepts marked, visually hidden and fitting content", async ({
  page,
}) => {
  const found = await overflowOf(
    page,
    `<section style="overflow:hidden">
      <div data-allow-clip>${wideRow}</div>
      <span style="position:absolute;width:1px;height:1px;overflow:hidden;white-space:nowrap">Screen reader only</span>
      <h1 style="overflow:hidden;font-size:56px;line-height:1.2;margin:0">Heading</h1>
    </section>`,
  );
  expect(found).toEqual([]);
});
