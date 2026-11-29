"use client";

import { useEffect } from "react";

const TARGETS = "[data-reveal], [data-reveal-stagger] > *";
const STATE = "data-reveal-state";
const ORDER = "--reveal-order";

function targetsWithin(node: Node): HTMLElement[] {
  if (!(node instanceof Element)) return [];
  const found = [...node.querySelectorAll<HTMLElement>(TARGETS)];
  if (node instanceof HTMLElement && node.matches(TARGETS)) found.push(node);
  return found;
}

export function ScrollReveal() {
  useEffect(() => {
    const viewport = new IntersectionObserver((entries) => {
      const entered = new Map<Element, number>();
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        const element = target as HTMLElement;
        const pending = element.getAttribute(STATE) === "pending";
        if (!isIntersecting && pending) continue;
        if (!isIntersecting && boundingClientRect.top >= window.innerHeight) {
          element.setAttribute(STATE, "pending");
          continue;
        }
        viewport.unobserve(element);
        if (!pending) continue;
        const group = element.parentElement;
        if (group?.hasAttribute("data-reveal-stagger")) {
          const order = entered.get(group) ?? 0;
          entered.set(group, order + 1);
          element.style.setProperty(ORDER, String(order));
        }
        element.setAttribute(STATE, "shown");
      }
    });
    const observe = (node: Node) => {
      for (const element of targetsWithin(node)) {
        if (!element.hasAttribute(STATE)) viewport.observe(element);
      }
    };
    const additions = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach(observe);
      }
    });

    observe(document.body);
    additions.observe(document.body, { childList: true, subtree: true });

    return () => {
      additions.disconnect();
      viewport.disconnect();
      for (const element of document.querySelectorAll(`[${STATE}="pending"]`)) {
        element.removeAttribute(STATE);
      }
    };
  }, []);

  return null;
}
