"use client";

import { useState, type ReactNode } from "react";

import { Tabs } from "./Tabs";
import { tabPanelProps } from "./tabIds";

export type TabPanel = { id: string; label: string; content: ReactNode };

export function TabPanels({
  idBase,
  label,
  panels,
  defaultSelectedId,
}: {
  idBase: string;
  label: string;
  panels: TabPanel[];
  defaultSelectedId?: string;
}) {
  const [selected, setSelected] = useState(defaultSelectedId ?? panels[0]?.id);
  const active = panels.find((panel) => panel.id === selected) ?? panels[0];
  return (
    <div className="flex w-full flex-col items-center gap-6xlarge">
      <Tabs
        idBase={idBase}
        label={label}
        tabs={panels.map(({ id, label: text }) => ({ id, label: text }))}
        surface="default"
        selectedId={active?.id}
        onSelect={setSelected}
      />
      {active ? (
        <div
          key={active.id}
          {...tabPanelProps(idBase, active.id)}
          className="crossfade-in w-full"
        >
          {active.content}
        </div>
      ) : null}
    </div>
  );
}
