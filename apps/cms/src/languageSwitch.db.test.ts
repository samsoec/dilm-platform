import { CONTACT_FORM_FIELDS } from "@dilm/shared-types";
import type { Payload } from "payload";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { isConsentEmpty } from "./blocks/consentForm";
import { seedTenants } from "./seed/tenants";

const database = process.env.SEED_TEST_DATABASE;

type Block = {
  id: string;
  blockType: string;
  form?: { consentText?: unknown };
};

const wording = Object.fromEntries(
  CONTACT_FORM_FIELDS.map((name) => [name, { label: `Label ${name}` }]),
);

const consent = (text: string) => ({
  root: {
    type: "root",
    version: 1,
    direction: "ltr",
    format: "",
    indent: 0,
    children: [
      {
        type: "paragraph",
        version: 1,
        direction: "ltr",
        format: "",
        indent: 0,
        textFormat: 0,
        children: [
          {
            type: "text",
            version: 1,
            text,
            format: 0,
            mode: "normal",
            style: "",
            detail: 0,
          },
        ],
      },
    ],
  },
});

describe.skipIf(!database)(
  "adding a section in English and its Indonesian consent",
  { timeout: 600_000 },
  () => {
    let payload: Payload;
    let tenant: number;
    let page: number;
    let block: string;

    const layoutOf = async (locale: "en" | "id") =>
      (
        (await payload.findByID({
          collection: "pages",
          id: page,
          draft: true,
          locale,
          fallbackLocale: false,
          depth: 0,
        })) as unknown as { layout: Block[]; _status: string }
      ).layout;

    beforeAll(async () => {
      if (database === "dilm") {
        throw new Error("Refusing to use the shared dev database.");
      }
      process.env.DATABASE_NAME = database;
      const { getPayload } = await import("payload");
      const { default: config } = await import("./payload.config");
      payload = await getPayload({ config });
      await seedTenants(payload);
      const { docs } = await payload.find({
        collection: "tenants",
        limit: 1,
        depth: 0,
      });
      tenant = docs[0]!.id as number;
      const created = await payload.create({
        collection: "pages",
        locale: "en",
        draft: true,
        data: {
          tenant,
          _status: "draft",
          title: "Contact",
          slug: "contact-flow",
        } as never,
      });
      page = created.id as number;
    }, 600_000);

    afterAll(async () => {
      await payload?.destroy();
    });

    it("adds the block in English as a draft", async () => {
      await payload.update({
        collection: "pages",
        id: page,
        locale: "en",
        draft: true,
        data: {
          _status: "draft",
          layout: [
            {
              blockType: "contactInquiry",
              form: { fields: wording, consentText: consent("I agree") },
            },
          ],
        } as never,
      });
      const layout = await layoutOf("en");
      expect(layout).toHaveLength(1);
      block = layout[0]!.id;
    });

    it("refuses an Indonesian save that still carries an unsaved block", async () => {
      await expect(
        payload.update({
          collection: "pages",
          id: page,
          locale: "id",
          draft: true,
          data: {
            _status: "draft",
            layout: [
              { id: block, blockType: "contactInquiry" },
              { blockType: "contactInquiry" },
            ],
          } as never,
        }),
      ).rejects.toThrow(
        /Rows can only be added, removed or reordered in English/,
      );
    });

    it("saves the Indonesian consent on the block ids English already has", async () => {
      await payload.update({
        collection: "pages",
        id: page,
        locale: "id",
        draft: true,
        data: {
          _status: "draft",
          layout: [
            {
              id: block,
              blockType: "contactInquiry",
              form: { consentText: consent("Saya setuju") },
            },
          ],
        } as never,
      });
      const layout = await layoutOf("id");
      expect(isConsentEmpty(layout[0]!.form!.consentText)).toBe(false);
    });

    it("publishes from English on the first try and keeps both consents", async () => {
      const published = await payload.update({
        collection: "pages",
        id: page,
        locale: "en",
        draft: false,
        data: {
          _status: "published",
          layout: [
            {
              id: block,
              blockType: "contactInquiry",
              form: { fields: wording, consentText: consent("I agree") },
            },
          ],
        } as never,
      });
      expect(published._status).toBe("published");
      for (const locale of ["en", "id"] as const) {
        const layout = await layoutOf(locale);
        expect(isConsentEmpty(layout[0]!.form!.consentText)).toBe(false);
      }
    });
  },
);
