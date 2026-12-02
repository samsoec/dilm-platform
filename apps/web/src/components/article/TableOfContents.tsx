"use client";

import { useEffect, useState } from "react";

import { FOCUS_RING, WHOLE_PIXEL_HEIGHT } from "../classes";

export type TocItem = { text: string; anchor: string };

const ACTIVE_LINE = 0.25;

function currentAnchor(anchors: string[]): string | null {
  const line = window.innerHeight * ACTIVE_LINE;
  let found: string | null = anchors[0] ?? null;
  for (const anchor of anchors) {
    const element = document.getElementById(anchor);
    if (element && element.getBoundingClientRect().top <= line) found = anchor;
  }
  return found;
}

export function TableOfContents({
  title,
  label,
  items,
}: {
  title?: string | null;
  label: string;
  items: TocItem[];
}) {
  const [active, setActive] = useState<string | null>(items[0]?.anchor ?? null);

  useEffect(() => {
    const anchors = items.map((item) => item.anchor);
    const update = () => setActive(currentAnchor(anchors));
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  if (items.length === 0) return null;
  return (
    <nav
      aria-label={title || label}
      data-slot="table-of-contents"
      className="flex flex-col gap-6xlarge"
    >
      {title ? (
        <p className={`text-heading-5 text-text-default ${WHOLE_PIXEL_HEIGHT}`}>
          {title}
        </p>
      ) : null}
      <ol className="flex flex-col gap-xxlarge">
        {items.map(({ text, anchor }) => {
          const current = anchor === active;
          return (
            <li key={anchor}>
              <a
                href={`#${anchor}`}
                aria-current={current ? "location" : undefined}
                onClick={(event) => {
                  const target = document.getElementById(anchor);
                  if (!target) return;
                  event.preventDefault();
                  const calm = window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                  ).matches;
                  target.scrollIntoView({
                    behavior: calm ? "auto" : "smooth",
                    block: "start",
                  });
                  window.history.replaceState(null, "", `#${anchor}`);
                  setActive(anchor);
                }}
                className={`block transition-interactive ${WHOLE_PIXEL_HEIGHT} ${FOCUS_RING} ${current ? "text-body-1-bold text-text-brand" : "text-body-1 text-text-subtle hover:text-text-brand"}`}
              >
                {text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
