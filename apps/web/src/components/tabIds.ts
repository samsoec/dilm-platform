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
