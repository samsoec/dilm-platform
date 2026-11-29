import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ScrollReveal } from "./ScrollReveal";

const observed = new Set<Element>();
let report: (entries: Partial<IntersectionObserverEntry>[]) => void;

class FakeIntersectionObserver {
  constructor(callback: IntersectionObserverCallback) {
    report = (entries) =>
      callback(entries as IntersectionObserverEntry[], this as never);
  }
  observe(element: Element) {
    observed.add(element);
  }
  unobserve(element: Element) {
    observed.delete(element);
  }
  disconnect() {
    observed.clear();
  }
}

const at = (target: Element, top: number) => ({
  target,
  isIntersecting: top >= 0 && top < window.innerHeight,
  boundingClientRect: { top } as DOMRectReadOnly,
});

const byId = (id: string) => document.getElementById(id)!;
const state = (id: string) => byId(id).getAttribute("data-reveal-state");
const order = (id: string) => byId(id).style.getPropertyValue("--reveal-order");

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  document.body.innerHTML = `
    <section id="above" data-reveal></section>
    <section id="visible" data-reveal></section>
    <section id="below" data-reveal></section>
    <ul data-reveal-stagger>
      <li id="a"></li><li id="b"></li><li id="c"></li>
    </ul>
    <p id="plain"></p>`;
});

afterEach(() => {
  cleanup();
  observed.clear();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("ScrollReveal", () => {
  it("leaves content alone until it is known to be below the viewport", () => {
    render(<ScrollReveal />);
    expect(document.querySelector("[data-reveal-state]")).toBeNull();
    expect([...observed].map((element) => element.id)).toEqual([
      "above",
      "visible",
      "below",
      "a",
      "b",
      "c",
    ]);
  });

  it("hides only what starts below the viewport, then reveals it once", () => {
    render(<ScrollReveal />);
    report([
      at(byId("above"), -500),
      at(byId("visible"), 10),
      at(byId("below"), 2000),
    ]);
    expect(state("above")).toBeNull();
    expect(state("visible")).toBeNull();
    expect(state("below")).toBe("pending");
    expect(observed.has(byId("visible"))).toBe(false);

    report([at(byId("below"), 100)]);
    expect(state("below")).toBe("shown");
    expect(order("below")).toBe("");
    expect(observed.has(byId("below"))).toBe(false);
  });

  it("staggers the cards that enter together, restarting each time", () => {
    render(<ScrollReveal />);
    const cards = ["a", "b", "c"].map(byId);
    report(cards.map((card) => at(card, 2000)));
    report([at(cards[0]!, 100), at(cards[1]!, 100)]);
    report([at(cards[2]!, 100)]);
    expect(["a", "b", "c"].map(order)).toEqual(["0", "1", "0"]);
    expect(["a", "b", "c"].map(state)).toEqual(["shown", "shown", "shown"]);
  });

  it("picks up content added after it mounted", async () => {
    render(<ScrollReveal />);
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div><section id="later" data-reveal></section></div>`,
    );
    await vi.waitFor(() => expect(observed.has(byId("later"))).toBe(true));
  });

  it("shows hidden content again when it unmounts", () => {
    const { unmount } = render(<ScrollReveal />);
    report([at(byId("below"), 2000)]);
    unmount();
    expect(state("below")).toBeNull();
    expect(observed.size).toBe(0);
  });
});
