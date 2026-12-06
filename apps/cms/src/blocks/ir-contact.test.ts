import { describe, expect, it } from "vitest";

import { irContact } from "./irContact";

describe("irContact", () => {
  const byName = (name: string) =>
    irContact.fields.find((f) => "name" in f && f.name === name);

  it("asks for a heading, company, address, phone and email", () => {
    for (const name of ["heading", "company", "address", "phone", "email"]) {
      expect(byName(name), name).toBeDefined();
    }
  });

  it("takes a multi-line address and an email field", () => {
    expect(byName("address")).toMatchObject({ type: "textarea" });
    expect(byName("email")).toMatchObject({ type: "email" });
  });
});
