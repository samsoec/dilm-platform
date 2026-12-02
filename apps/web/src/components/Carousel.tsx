"use client";

import {
  Children,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { IconButton } from "./Button";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";

export type CarouselProps = {
  label: string;
  previousLabel: string;
  nextLabel: string;
  itemClassName: string;
  children: ReactNode;
  startAt?: "start" | "end";
  controlsGap?: "default" | "tight";
};

const CONTROLS_GAP = { default: "mt-6xlarge", tight: "mt-4xlarge" } as const;

export function Carousel({
  label,
  previousLabel,
  nextLabel,
  itemClassName,
  children,
  startAt = "start",
  controlsGap = "default",
}: CarouselProps) {
  const track = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(startAt === "end" ? 1 : 0);

  const measure = useCallback(() => {
    const node = track.current;
    if (!node) return;
    const span = node.scrollWidth - node.clientWidth;
    setProgress(span > 0 ? Math.min(1, node.scrollLeft / span) : 0);
  }, []);

  useLayoutEffect(() => {
    const node = track.current;
    if (node && startAt === "end") node.scrollLeft = node.scrollWidth;
    measure();
  }, [startAt, measure]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  function page(direction: -1 | 1) {
    const node = track.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    node.scrollBy({
      left: direction * node.clientWidth,
      behavior: reduced.matches ? "auto" : "smooth",
    });
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="w-full"
    >
      <ul
        ref={track}
        onScroll={measure}
        className="flex snap-x snap-proximity gap-4xlarge overflow-x-auto overscroll-x-contain [scrollbar-width:none] motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden focus-visible:outline-solid focus-visible:outline-(length:--spacing-small) focus-visible:outline-offset-(--spacing-small) focus-visible:outline-border-action"
      >
        {Children.toArray(children).map((child, index) => (
          <li key={index} className={`shrink-0 snap-start ${itemClassName}`}>
            {child}
          </li>
        ))}
      </ul>
      <div
        className={`relative flex items-center justify-between ${CONTROLS_GAP[controlsGap]}`}
      >
        <IconButton
          icon={ArrowLeftIcon}
          label={previousLabel}
          onClick={() => page(-1)}
        />
        <div
          aria-hidden
          className="absolute inset-x-[0] mx-auto h-medium w-[7.5rem] overflow-hidden rounded-full bg-surface-brand-subtle"
        >
          <div
            className="h-full w-1/2 rounded-full bg-dark-indigo-500"
            style={{ translate: `${progress * 100}% 0` }}
          />
        </div>
        <IconButton
          icon={ArrowRightIcon}
          label={nextLabel}
          onClick={() => page(1)}
        />
      </div>
    </section>
  );
}
