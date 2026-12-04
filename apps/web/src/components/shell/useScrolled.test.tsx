import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useScrolled } from "./useScrolled";

function scrollTo(y: number) {
  act(() => {
    Object.defineProperty(window, "scrollY", { value: y, configurable: true });
    window.dispatchEvent(new Event("scroll"));
  });
}

afterEach(() => {
  cleanup();
  scrollTo(0);
});

describe("useScrolled", () => {
  it("is false at the top", () => {
    const { result } = renderHook(() => useScrolled());
    expect(result.current).toBe(false);
  });

  it("turns true on the first pixel and back at the top", () => {
    const { result } = renderHook(() => useScrolled());
    scrollTo(1);
    expect(result.current).toBe(true);
    scrollTo(0);
    expect(result.current).toBe(false);
  });

  it("starts true when mounted already scrolled", () => {
    scrollTo(300);
    const { result } = renderHook(() => useScrolled());
    expect(result.current).toBe(true);
  });

  it("stays false when disabled", () => {
    const { result } = renderHook(() => useScrolled(false));
    scrollTo(50);
    expect(result.current).toBe(false);
  });
});
