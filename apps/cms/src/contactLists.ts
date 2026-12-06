type Row = { value?: string | null } | null | undefined;

export function contactValues(
  rows: readonly Row[] | null | undefined,
  legacy?: string | null,
): string[] {
  const listed = (rows ?? []).flatMap((row) => {
    const value = row?.value?.trim();
    return value ? [value] : [];
  });
  if (listed.length > 0) return listed;
  const single = legacy?.trim();
  return single ? [single] : [];
}
