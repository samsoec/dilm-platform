import { IR_DOCUMENT_TYPES as SHARED_TYPES } from "@dilm/shared-types";
import { describe, expect, it } from "vitest";

import { IR_DOCUMENT_TYPES } from "./irDocumentTypes";

describe("the investor document types", () => {
  it("are the same in the CMS and in shared-types", () => {
    expect([...SHARED_TYPES].sort()).toEqual([...IR_DOCUMENT_TYPES].sort());
  });
});
