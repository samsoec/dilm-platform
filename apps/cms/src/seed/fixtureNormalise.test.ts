import { describe, expect, it } from "vitest";

import {
  FIXTURE_TIMESTAMP,
  mediaFilenames,
  normaliseFixture,
} from "./fixtureNormalise";

const first = "6ba7b8109dad11d180b400c0";
const second = "7ba7b8109dad11d180b400c1";

describe("normaliseFixture", () => {
  it("replaces what changes between two exports of the same content", () => {
    const response = {
      id: 7,
      createdAt: "2026-11-30T08:00:00.000Z",
      publishedAt: "2026-03-12T00:00:00.000Z",
      layout: [{ id: first }, { id: second }, { id: first }],
      image: { filesize: 1234, sizes: { card: { filesize: 99 } } },
    };

    expect(normaliseFixture(response)).toEqual({
      id: 7,
      createdAt: FIXTURE_TIMESTAMP,
      publishedAt: "2026-03-12T00:00:00.000Z",
      layout: [
        { id: "000000000000000000000001" },
        { id: "000000000000000000000002" },
        { id: "000000000000000000000001" },
      ],
      image: { filesize: null, sizes: { card: { filesize: null } } },
    });
  });
});

describe("mediaFilenames", () => {
  it("lists the originals and sizes of every image once", () => {
    const image = {
      filename: "a.jpg",
      mimeType: "image/jpeg",
      sizes: {
        w640: { filename: "a-640.webp", mimeType: "image/webp" },
        w960: { filename: null, mimeType: null },
      },
    };

    expect(
      mediaFilenames([
        image,
        { nested: image },
        { filename: "tds.pdf", mimeType: "application/pdf" },
      ]),
    ).toEqual(["a-640.webp", "a.jpg"]);
  });
});
