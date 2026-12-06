import type { ArrayField, Field, GroupField } from "payload";
import { describe, expect, it } from "vitest";

import {
  MAX_DATA_TABLES,
  MAX_DATA_TABLE_COLUMNS,
  dataTable,
} from "./dataTable";

const find = (fields: Field[], name: string): Field => {
  const found = fields.find((f) => "name" in f && f.name === name);
  if (!found) throw new Error(name);
  return found;
};

describe("dataTable", () => {
  const tables = find(dataTable.fields, "tables") as ArrayField;

  it("holds one to six tables", () => {
    expect(tables.minRows).toBe(1);
    expect(tables.maxRows).toBe(MAX_DATA_TABLES);
    expect(MAX_DATA_TABLES).toBe(6);
  });

  it("caps the columns and requires a row label column", () => {
    const columns = find(tables.fields, "columns") as ArrayField;
    expect(columns.minRows).toBe(2);
    expect(columns.maxRows).toBe(MAX_DATA_TABLE_COLUMNS);
  });

  it("localises headers and labels but not the figures", () => {
    const columns = find(tables.fields, "columns") as ArrayField;
    expect(find(columns.fields, "header")).toMatchObject({ localized: true });
    const rows = find(tables.fields, "rows") as ArrayField;
    expect(find(rows.fields, "label")).toMatchObject({ localized: true });
    const cells = find(rows.fields, "cells") as ArrayField;
    expect(find(cells.fields, "value")).not.toMatchObject({ localized: true });
  });

  it("has an optional footer row", () => {
    const footer = find(tables.fields, "footer") as GroupField;
    expect(footer.type).toBe("group");
    expect(find(footer.fields, "footerCells")).toMatchObject({
      type: "array",
    });
  });
});
