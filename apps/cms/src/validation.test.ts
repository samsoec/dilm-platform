import type { TextFieldSingleValidation } from "payload";
import { describe, expect, it } from "vitest";

import {
  isGa4MeasurementId,
  isHttpsUrl,
  isInternalPath,
  isMapsEmbed,
  mapsEmbedSrc,
  isPhoneNumber,
  isWhatsAppLink,
} from "./validation";

function check(validate: TextFieldSingleValidation, value: string) {
  return validate(value, {} as Parameters<TextFieldSingleValidation>[1]);
}

describe("field validators", () => {
  it("leave empty optional fields alone", () => {
    for (const validate of [
      isHttpsUrl,
      isInternalPath,
      isGa4MeasurementId,
      isWhatsAppLink,
      isPhoneNumber,
    ]) {
      expect(check(validate, "")).toBe(true);
    }
  });

  it("accept only https links", () => {
    expect(check(isHttpsUrl, "https://instagram.com/dilgroup")).toBe(true);
    expect(check(isHttpsUrl, "http://instagram.com/dilgroup")).toBeTypeOf(
      "string",
    );
    expect(check(isHttpsUrl, "instagram.com/dilgroup")).toBeTypeOf("string");
  });

  it("accept only site paths without a locale prefix", () => {
    expect(check(isInternalPath, "/about")).toBe(true);
    expect(check(isInternalPath, "/en/about")).toBeTypeOf("string");
    expect(check(isInternalPath, "about")).toBeTypeOf("string");
  });

  it("accept only GA4 measurement IDs", () => {
    expect(check(isGa4MeasurementId, "G-AB12CD34EF")).toBe(true);
    expect(check(isGa4MeasurementId, "UA-12345-1")).toBe(
      "Use the G-XXXXXXXXXX format",
    );
  });

  it("accept only wa.me links with a full number", () => {
    expect(check(isWhatsAppLink, "https://wa.me/6281234567890")).toBe(true);
    expect(check(isWhatsAppLink, "https://wa.me/6281234567890?text=Hi")).toBe(
      true,
    );
    expect(check(isWhatsAppLink, "https://wa.me/081234")).toBeTypeOf("string");
    expect(check(isWhatsAppLink, "wa.me/62215550123")).toBe(
      "Start with https://",
    );
    expect(
      check(isWhatsAppLink, "https://example.com/6281234567890"),
    ).toBeTypeOf("string");
  });

  it("accept phone numbers but not free text", () => {
    expect(check(isPhoneNumber, "+62 21 555-0100")).toBe(true);
    expect(check(isPhoneNumber, "call us")).toBeTypeOf("string");
  });
});

describe("Google Maps embed", () => {
  const src = "https://www.google.com/maps/embed?pb=!1m18!1m12&amp;x";
  const html = `<iframe src="${src}" width="600" height="450" loading="lazy"></iframe>`;

  it("keeps only the iframe src from pasted embed HTML", () => {
    expect(mapsEmbedSrc(html)).toBe(src.replace("&amp;", "&"));
    expect(mapsEmbedSrc(`  ${src}  `)).toBe(src);
    expect(mapsEmbedSrc(undefined)).toBeUndefined();
  });

  it("accepts only https://www.google.com/maps/embed?pb=", () => {
    expect(check(isMapsEmbed, mapsEmbedSrc(html) as string)).toBe(true);
    expect(check(isMapsEmbed, "")).toBe(true);
    for (const bad of [
      "https://www.google.com/maps/embed?pb=",
      "https://www.google.com/maps?q=x",
      "https://maps.google.com/maps/embed?pb=x",
      "http://www.google.com/maps/embed?pb=x",
      "https://evil.test/?https://www.google.com/maps/embed?pb=x",
      "<iframe src='https://evil.test/x'></iframe>",
      "<iframe></iframe>",
    ]) {
      expect(check(isMapsEmbed, mapsEmbedSrc(bad) as string)).toBeTypeOf(
        "string",
      );
    }
  });
});
