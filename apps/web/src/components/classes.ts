export const FOCUS_RING =
  "focus-visible:outline-solid focus-visible:outline-(length:--spacing-small) focus-visible:outline-offset-(--spacing-small) focus-visible:outline-border-action";

export const WHOLE_PIXEL_WIDTH =
  "w-[calc-size(fit-content,round(up,size,1px))]";

export const WHOLE_PIXEL_HEIGHT = "h-[calc-size(auto,round(up,size,1px))]";

export const FOCUS_RING_ON_DARK =
  "focus-visible:outline-solid focus-visible:outline-(length:--spacing-small) focus-visible:outline-offset-(--spacing-small) focus-visible:outline-surface-default";

export const BORDER_FAINT = "border-border-default opacity-30";

export function tabItemClasses(selected: boolean) {
  const paint = selected
    ? "bg-surface-brand text-text-invert"
    : "text-text-default hover:bg-surface-brand-subtle";
  return `inline-flex shrink-0 cursor-pointer items-center gap-xlarge rounded-xlarge px-xxxlarge py-xlarge text-body-2-bold whitespace-nowrap transition-interactive ${WHOLE_PIXEL_HEIGHT} ${FOCUS_RING} ${paint}`;
}
