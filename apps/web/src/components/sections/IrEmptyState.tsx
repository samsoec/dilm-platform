import type { IrDocumentsBlock } from "@dilm/shared-types";

import { WHOLE_PIXEL_HEIGHT } from "../classes";
import { SearchIcon } from "../icons";

export function IrEmptyState({
  emptyState,
}: {
  emptyState: IrDocumentsBlock["emptyState"];
}) {
  const title = emptyState?.title?.trim();
  if (!title) return null;
  const description = emptyState?.description?.trim();
  return (
    <div
      data-reveal
      data-empty-state
      className="flex flex-col items-center gap-[2rem] text-center"
    >
      <span className="flex size-[4rem] items-center justify-center text-icon-default">
        <SearchIcon size={64} />
      </span>
      <div className="flex w-full flex-col items-center gap-[1rem]">
        <h3
          className={`w-full text-heading-5 text-text-default ${WHOLE_PIXEL_HEIGHT}`}
        >
          {title}
        </h3>
        {description ? (
          <p
            className={`w-full text-body-2 text-text-subtle ${WHOLE_PIXEL_HEIGHT}`}
          >
            <span className="mx-auto line-clamp-2 max-w-[26.5rem] whitespace-pre-line">
              {description}
            </span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
