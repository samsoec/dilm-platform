type Row = { value?: string | null } | null | undefined;

export function contactValues(
  rows: readonly Row[] | null | undefined,
): string[] {
  return (rows ?? []).flatMap((row) => {
    const value = row?.value?.trim();
    return value ? [value] : [];
  });
}
