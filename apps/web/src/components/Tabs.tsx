"use client";

import {
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { FOCUS_RING, WHOLE_PIXEL_HEIGHT, WHOLE_PIXEL_WIDTH } from "./classes";

export type TabItemProps = ComponentProps<"button"> & {
  selected?: boolean;
  icon?: ReactNode;
};

export function TabItem({
  selected = false,
  icon,
  children,
  ...props
}: TabItemProps) {
  const paint = selected
    ? "bg-surface-brand text-text-invert"
    : "bg-surface-subtle text-text-default hover:bg-surface-brand-subtle";
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex shrink-0 cursor-pointer items-center gap-xlarge rounded-xlarge px-xxxlarge py-xlarge text-body-2-bold whitespace-nowrap transition-interactive ${WHOLE_PIXEL_HEIGHT} ${FOCUS_RING} ${paint}`}
    >
      {icon}
      <span className={WHOLE_PIXEL_WIDTH}>{children}</span>
    </button>
  );
}

export type Tab = { id: string; label: string; icon?: ReactNode };

export type TabsOrientation = "horizontal" | "vertical";

export function tabId(idBase: string, id: string) {
  return `${idBase}-tab-${id}`;
}

export function tabPanelProps(idBase: string, id: string) {
  return {
    role: "tabpanel",
    id: `${idBase}-panel-${id}`,
    "aria-labelledby": tabId(idBase, id),
  } as const;
}

const STEPS: Record<TabsOrientation, Record<string, number>> = {
  horizontal: { ArrowLeft: -1, ArrowRight: 1 },
  vertical: { ArrowUp: -1, ArrowDown: 1 },
};

export function Tabs({
  idBase,
  label,
  tabs,
  orientation = "horizontal",
  selectedId,
  defaultSelectedId,
  onSelect,
}: {
  idBase: string;
  label: string;
  tabs: Tab[];
  orientation?: TabsOrientation;
  selectedId?: string;
  defaultSelectedId?: string;
  onSelect?: (id: string) => void;
}) {
  const [ownId, setOwnId] = useState(defaultSelectedId ?? tabs[0]?.id);
  const selected = selectedId ?? ownId;

  function select(id: string) {
    setOwnId(id);
    onSelect?.(id);
  }

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = STEPS[orientation][event.key];
    let next: number;
    if (step !== undefined) next = (index + step + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    const { id } = tabs[next]!;
    select(id);
    document.getElementById(tabId(idBase, id))?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      className={`inline-flex max-w-full gap-xlarge rounded-xxxlarge bg-surface-subtle p-xlarge ${
        orientation === "vertical" ? "flex-col" : "overflow-x-auto"
      }`}
    >
      {tabs.map((tab, index) => (
        <TabItem
          key={tab.id}
          id={tabId(idBase, tab.id)}
          role="tab"
          aria-selected={tab.id === selected}
          aria-controls={tabPanelProps(idBase, tab.id).id}
          tabIndex={tab.id === selected ? 0 : -1}
          selected={tab.id === selected}
          icon={tab.icon}
          onClick={() => select(tab.id)}
          onKeyDown={(event) => move(event, index)}
        >
          {tab.label}
        </TabItem>
      ))}
    </div>
  );
}
