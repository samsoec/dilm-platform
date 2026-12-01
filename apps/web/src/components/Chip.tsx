import type { ReactNode } from "react";

import { WHOLE_PIXEL_HEIGHT } from "./classes";

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-6xlarge items-center rounded-xlarge bg-surface-brand-subtle px-xxlarge text-body-3 text-text-brand">
      <span className={WHOLE_PIXEL_HEIGHT}>{children}</span>
    </span>
  );
}
