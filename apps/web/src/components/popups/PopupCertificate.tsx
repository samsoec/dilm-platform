"use client";

import type { SiteMedia } from "@dilm/shared-types";
import Image from "next/image";
import { useId, useState, type ReactNode } from "react";

import { mediaSrc } from "@/images/mediaImage";

import { IconButton } from "../Button";
import { ArrowLeftIcon, ArrowRightIcon, XIcon } from "../icons";

import { useModalFocus } from "./useModalFocus";

export type CertificateImage = {
  photo: SiteMedia | null;
  thumbnail?: SiteMedia | null;
  label: string;
};

export type PopupCertificateProps = {
  title: string;
  images: CertificateImage[];
  index: number;
  onIndexChange?: (index: number) => void;
  onClose?: () => void;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
};

const WINDOW = 3;

function Photo({
  photo,
  sizes,
  active = false,
}: {
  photo: SiteMedia | null;
  sizes: string;
  active?: boolean;
}) {
  const src = photo === null ? null : mediaSrc(photo);
  if (photo === null || src === null) return null;
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={sizes}
      className={`rounded-xxxlarge object-cover ${active ? "outline-solid outline-2 -outline-offset-2 outline-border-action" : ""}`}
    />
  );
}

export function PopupCertificate({
  title,
  images,
  index,
  onIndexChange,
  onClose,
  closeLabel,
  previousLabel,
  nextLabel,
}: PopupCertificateProps) {
  const current = index;
  const count = images.length;
  const go = (next: number) => {
    if (count === 0) return;
    onIndexChange?.((next + count) % count);
  };
  const start = Math.min(
    Math.max(0, current - 1),
    Math.max(0, images.length - WINDOW),
  );
  const shown = images.slice(start, start + WINDOW);
  const selected = images[current];

  return (
    <div className="@container w-full max-w-[35rem]">
      <div className="flex justify-end">
        <IconButton
          variant="invert"
          icon={XIcon}
          label={closeLabel}
          onClick={onClose}
        />
      </div>
      <div className="mt-4xlarge">
        <div
          role="img"
          aria-label={selected?.label ?? title}
          className="relative aspect-[560/808] w-full overflow-hidden rounded-xxxlarge bg-surface-subtle"
        >
          {selected ? (
            <Photo
              photo={selected.photo}
              sizes="(min-width: 640px) 560px, 100vw"
            />
          ) : null}
        </div>
        <div className="relative h-[8rem] w-full">
          <IconButton
            variant="default"
            icon={ArrowLeftIcon}
            label={previousLabel}
            onClick={() => go(current - 1)}
            className="absolute top-7xlarge left-5xlarge z-10"
          />
          <ul
            data-allow-overlap=""
            className="absolute top-5xlarge left-[2.9375rem] flex gap-xlarge @min-[32rem]:left-[9.5rem]"
            aria-label={title}
          >
            {shown.map((image, offset) => {
              const at = start + offset;
              const active = at === current;
              return (
                <li key={at}>
                  <button
                    type="button"
                    aria-label={image.label}
                    aria-current={active ? "true" : undefined}
                    onClick={() => go(at)}
                    className={`relative block size-[5rem] cursor-pointer overflow-hidden rounded-xxxlarge bg-surface-subtle focus-visible:outline-solid focus-visible:outline-(length:--spacing-small) focus-visible:outline-offset-(--spacing-small) focus-visible:outline-surface-default`}
                  >
                    <Photo
                      photo={image.thumbnail ?? image.photo}
                      sizes="80px"
                      active={active}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
          <IconButton
            variant="default"
            icon={ArrowRightIcon}
            label={nextLabel}
            onClick={() => go(current + 1)}
            className="absolute top-7xlarge right-5xlarge z-10"
          />
        </div>
      </div>
    </div>
  );
}

export function CertificateDialog({
  open,
  onClose,
  initialIndex = 0,
  ...popup
}: Omit<PopupCertificateProps, "index" | "onIndexChange" | "onClose"> & {
  open: boolean;
  onClose: () => void;
  initialIndex?: number;
}): ReactNode {
  const labelId = useId();
  const [index, setIndex] = useState(initialIndex);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setIndex(initialIndex);
  }
  const ref = useModalFocus(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-[0] z-50 flex items-center justify-center overflow-y-auto bg-overlay-default p-4xlarge">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        tabIndex={-1}
        className="w-full max-w-[35rem] outline-none"
      >
        <h2 id={labelId} className="sr-only">
          {popup.title}
        </h2>
        <PopupCertificate
          {...popup}
          index={index}
          onIndexChange={setIndex}
          onClose={onClose}
        />
      </div>
    </div>
  );
}
