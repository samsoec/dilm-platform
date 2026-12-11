import type {
  AccessArgs,
  CollectionAfterReadHook,
  CollectionConfig,
  Field,
  FieldHook,
  GlobalConfig,
  FieldAccess,
  RelationshipField,
  SelectFieldSingleValidation,
} from "payload";
import { CONTACT_FIELD_LIMITS } from "@dilm/shared-types";
import { describe, expect, it } from "vitest";

import { type Role, superAdminsOrSelf, tenantMembers } from "./access";
import { validateBrandColor } from "./admin/brandColor";
import { ICON_NAMES } from "./admin/icons";
import { type CollectionNav, navGroupByLabel } from "./admin/navGroups";
import { collections, globals } from "./collections";
import { ContactSubmissions } from "./collections/ContactSubmissions";
import { CvSubmissions } from "./collections/CvSubmissions";
import { IrDocuments } from "./collections/IrDocuments";
import { Tenants } from "./collections/Tenants";
import {
  defaultNameFromEmail,
  nameFromEmail,
  nameOnlyForOthers,
  Users,
} from "./collections/Users";
import {
  isUniquePlatform,
  SOCIAL_PLATFORMS,
  TenantSettings,
} from "./collections/TenantSettings";
import { withSuperAdminAuthors } from "./tenancy";
import {
  applyMultiTenant,
  childFields,
  fieldNames,
  findField,
} from "./testing";

const ALL = collections;

const TENANT_SCOPED = [
  "tenant-settings",
  "media",
  "consent-logs",
  "ir-documents",
  "documents",
  "cv-submissions",
  "contact-submissions",
  "header",
  "footer",
  "site-messages",
  "pages",
  "jobs",
  "posts",
  "detail-templates",
];

const IP_ADDRESS_PATTERN =
  /^ip$|^ip[A-Z_]|Ip$|ip_?address|remoteAddr|forwarded/i;

const SYSTEM_MANAGED = [
  "applicantNotifiedAt",
  "recruiterNotifiedAt",
  "externalSyncStatus",
  "externalSyncAttempts",
  "externalSyncTriedAt",
];

function user(roles: Role[], tenantIds: number[] = []) {
  return {
    id: 99,
    collection: "users",
    roles,
    tenants: tenantIds.map((tenant) => ({ tenant })),
  };
}

const superAdmin = user(["super-admin"]);
const editor = user(["tenant-editor"], [1]);
const viewer = user(["tenant-viewer"], [1]);

function navProblems(configs: (CollectionConfig | GlobalConfig)[]): string[] {
  return configs.flatMap(({ slug, admin }) => {
    if (admin?.group === undefined || admin.group === false) {
      return [`${slug} has no admin.group`];
    }
    return navGroupByLabel(admin.group)
      ? []
      : [`${slug} names a group missing from NAV_GROUPS`];
  });
}

function configured() {
  return applyMultiTenant(ALL);
}

function call(
  collection: CollectionConfig,
  key: "read" | "create" | "update" | "delete",
  as: object | null,
) {
  return collection.access![key]!({ req: { user: as } } as AccessArgs);
}

function field(collection: CollectionConfig, name: string): Field {
  const found = findField(collection.fields, name);
  if (!found) throw new Error(`${collection.slug} has no ${name} field`);
  return found;
}

function nested(fields: Field[], name: string): Field {
  for (const candidate of fields) {
    if ("name" in candidate && candidate.name === name) return candidate;
    const found = nested(childFields(candidate), name);
    if (found) return found;
  }
  return undefined as unknown as Field;
}

function fieldAllows(
  collection: CollectionConfig,
  name: string,
  key: "create" | "update",
  as: object,
) {
  const access = (
    field(collection, name) as { access?: Record<string, FieldAccess> }
  ).access?.[key];
  if (!access) return true;
  return access({ req: { user: as } } as Parameters<FieldAccess>[0]);
}

describe("the collections", () => {
  it("are all registered", async () => {
    const collection = await configured();

    for (const { slug } of ALL) {
      expect(collection(slug).slug).toBe(slug);
    }
    expect(ALL).toHaveLength(23);
  });

  it("put every content collection under a required tenant", async () => {
    const collection = await configured();

    for (const slug of TENANT_SCOPED) {
      expect(field(collection(slug), "tenant")).toMatchObject({
        type: "relationship",
        relationTo: "tenants",
        validate: expect.any(Function),
      });
    }
  });

  it("scope every content collection's reads to the user's tenants", async () => {
    const collection = await configured();

    for (const slug of TENANT_SCOPED) {
      expect(await call(collection(slug), "read", viewer)).toEqual({
        tenant: { in: [1] },
      });
      expect(await call(collection(slug), "read", superAdmin)).toBe(true);
    }
  });

  it("store no IP address anywhere (FR-CMS-15, NFR-CMS-08)", async () => {
    const collection = await configured();

    for (const { slug } of ALL) {
      expect(
        fieldNames(collection(slug).fields).filter((name) =>
          IP_ADDRESS_PATTERN.test(name),
        ),
      ).toEqual([]);
    }
  });
});

describe("the sidebar navigation (FR-UI-01 to FR-UI-03)", () => {
  it("files every collection and global under a NAV_GROUPS group", async () => {
    const collection = await configured();

    expect(navProblems(ALL.map(({ slug }) => collection(slug)))).toEqual([]);
    expect(navProblems(globals)).toEqual([]);
  });

  it("flags a collection with no group or an unknown group", () => {
    expect(
      navProblems([
        { slug: "pages", fields: [] },
        { slug: "products", admin: { group: "Catalogue" }, fields: [] },
      ]),
    ).toEqual([
      "pages has no admin.group",
      "products names a group missing from NAV_GROUPS",
    ]);
  });

  it.each(ALL.map((config) => [config.slug, config]))(
    "labels %s in English and Indonesian",
    (_, config) => {
      for (const form of ["singular", "plural"] as const) {
        const label = config.labels?.[form] as Record<string, unknown>;
        expect(label, `${form} label`).toMatchObject({
          en: expect.stringMatching(/\S/),
          id: expect.stringMatching(/\S/),
        });
      }
    },
  );

  it("uses plain language, never system terms, in labels (PR-UX-07)", () => {
    const labels = ALL.flatMap(({ labels }) =>
      [labels?.singular, labels?.plural].flatMap((label) =>
        Object.values(label as Record<string, string>),
      ),
    );
    expect(
      labels.filter((label) => /tenant|submission|log\b/i.test(label)),
    ).toEqual([]);
  });

  it("gives every collection the sidebar icon from TRD-UI §4.1", () => {
    expect(
      Object.fromEntries(
        ALL.map(({ slug, custom }) => [
          slug,
          (custom?.nav as CollectionNav | undefined)?.icon,
        ]),
      ),
    ).toEqual({
      header: "web_asset",
      footer: "call_to_action",
      "site-messages": "campaign",
      "cv-submissions": "badge",
      "contact-submissions": "mail",
      "consent-logs": "verified_user",
      "ir-documents": "description",
      documents: "picture_as_pdf",
      media: "photo_library",
      "tenant-settings": "tune",
      users: "group",
      tenants: "domain",
      pages: "account_tree",
      "shared-pages": "public",
      products: "science",
      solutions: "lightbulb",
      jobs: "work",
      posts: "newspaper",
      categories: "sell",
      "shared-detail-templates": "dashboard_customize",
      "detail-templates": "dashboard_customize",
      routes: "link",
      "refresh-status": "link",
    });
  });

  it("gives every collection a sidebar icon", () => {
    expect(
      ALL.filter(
        (config) => !(config.custom?.nav as CollectionNav | undefined),
      ).map(({ slug }) => slug),
    ).toEqual([]);
  });

  it("gives every custom.nav a known icon", () => {
    for (const config of [...ALL, ...globals]) {
      const nav = config.custom?.nav as CollectionNav | undefined;
      if (nav) expect(ICON_NAMES).toContain(nav.icon);
    }
  });
});

describe("tenants", () => {
  it("stores a brand colour only Super Admins can set (FR-UI-09)", () => {
    expect(field(Tenants, "brandColor")).toMatchObject({
      type: "text",
      validate: validateBrandColor,
    });
    expect(fieldAllows(Tenants, "brandColor", "create", superAdmin)).toBe(true);
    expect(fieldAllows(Tenants, "brandColor", "update", editor)).toBe(false);
  });

  it("can't be created or deleted in the admin, only edited by Super Admins (FR-CMS-02/03)", async () => {
    const tenants = (await configured())("tenants");

    for (const as of [superAdmin, editor]) {
      expect(await call(tenants, "create", as)).toBe(false);
      expect(await call(tenants, "delete", as)).toBe(false);
    }
    expect(await call(tenants, "update", superAdmin)).toBe(true);
    expect(await call(tenants, "update", editor)).toBe(false);
  });
});

describe("users", () => {
  it("carries roles and a list of tenants", async () => {
    const users = (await configured())("users");
    const tenants = field(users, "tenants") as { fields: Field[] };

    expect(field(users, "roles")).toMatchObject({
      type: "select",
      hasMany: true,
    });
    expect(field({ ...users, fields: tenants.fields }, "tenant")).toMatchObject(
      { type: "relationship", relationTo: "tenants" },
    );
  });

  it("names users, editable by Super Admins or the user themself", () => {
    expect(field(Users, "name")).toMatchObject({ type: "text" });
    expect(field(Users, "name")).not.toHaveProperty("access");
    expect(Users.access!.update).toBe(superAdminsOrSelf);
    expect(Users.admin).toMatchObject({
      useAsTitle: "name",
      defaultColumns: [
        "name",
        "roles",
        "sites",
        "status",
        "lastLoginAt",
        "actions",
      ],
    });
  });

  it("lets every member see who saved something, but only by name", () => {
    expect(Users.access!.read).toBe(tenantMembers);
    expect(Users.hooks?.afterRead).toContain(nameOnlyForOthers);

    const rani = {
      id: 7,
      name: "Rani Saputra",
      email: "rani@duniakimiautama.com",
      roles: ["tenant-editor"],
      tenants: [{ tenant: 2 }],
    };
    const read = (viewer: object | undefined) =>
      nameOnlyForOthers({
        doc: rani,
        req: { user: viewer },
      } as unknown as Parameters<CollectionAfterReadHook>[0]);

    expect(read({ id: 9, roles: ["tenant-viewer"] })).toEqual({
      id: 7,
      name: "Rani Saputra",
    });
    expect(read({ id: 7, roles: ["tenant-editor"] })).toBe(rani);
    expect(read({ id: 1, roles: ["super-admin"] })).toBe(rani);
    expect(read(undefined)).toBe(rani);
  });

  it("adds Super Admins to the colleagues a member can read", () => {
    const sameCompany = { "tenants.tenant": { in: [2] } };
    expect(
      withSuperAdminAuthors({ accessKey: "read", accessResult: sameCompany }),
    ).toEqual({
      or: [sameCompany, { roles: { in: ["super-admin"] } }],
    });
    expect(
      withSuperAdminAuthors({ accessKey: "update", accessResult: sameCompany }),
    ).toBe(sameCompany);
    expect(
      withSuperAdminAuthors({ accessKey: "read", accessResult: true }),
    ).toBe(true);
  });

  it("falls back to the email local part, as the migration backfill does", () => {
    const hook = (value: unknown, email: string | undefined, stored?: string) =>
      defaultNameFromEmail({
        value,
        data: email === undefined ? {} : { email },
        originalDoc: stored === undefined ? undefined : { email: stored },
      } as Parameters<FieldHook>[0]);

    expect(nameFromEmail("rani.saputra@duniakimiautama.com")).toBe(
      "rani.saputra",
    );
    expect(nameFromEmail("")).toBeUndefined();
    expect(hook("  Rani Saputra ", "rani@duniakimiautama.com")).toBe(
      "Rani Saputra",
    );
    expect(hook("", "rani@duniakimiautama.com")).toBe("rani");
    expect(hook(undefined, undefined, "hendra@likutelaga.com")).toBe("hendra");
  });
});

describe("tenant-settings", () => {
  it("holds one document per tenant", async () => {
    const settings = (await configured())("tenant-settings");

    expect(field(settings, "tenant")).toMatchObject({ unique: true });
  });

  it("has the settings fields", () => {
    expect(fieldNames(TenantSettings.fields)).toEqual(
      expect.arrayContaining([
        "siteName",
        "contactEmail",
        "contactPhone",
        "recruiterEmail",
        "socialLinks",
        "defaultSeo",
        "title",
        "description",
        "ogImage",
        "analyticsId",
        "waLink",
      ]),
    );
  });

  it("keeps the brand identity in one group", () => {
    const brand = field(TenantSettings, "brand") as { fields: Field[] };

    expect(brand).toMatchObject({ type: "group" });
    expect(fieldNames(brand.fields)).toEqual([
      "logoOnLight",
      "logoOnDark",
      "legalName",
      "tagline",
      "address",
    ]);
    for (const name of ["logoOnDark", "logoOnLight"]) {
      expect(nested(brand.fields, name)).toMatchObject({
        type: "upload",
        relationTo: "media",
      });
    }
    expect(nested(brand.fields, "legalName")).toMatchObject({ type: "text" });
    for (const name of ["tagline", "address"]) {
      expect(nested(brand.fields, name)).toMatchObject({
        type: "textarea",
        localized: true,
      });
    }
    expect(
      (nested(brand.fields, "legalName") as { localized?: boolean }).localized,
    ).toBeUndefined();
  });

  it("offers the four social platforms in the design", () => {
    expect(SOCIAL_PLATFORMS).toEqual([
      "linkedin",
      "instagram",
      "facebook",
      "youtube",
    ]);
    expect(nested(TenantSettings.fields, "platform")).toMatchObject({
      options: [
        { label: "LinkedIn", value: "linkedin" },
        { label: "Instagram", value: "instagram" },
        { label: "Facebook", value: "facebook" },
        { label: "YouTube", value: "youtube" },
      ],
      validate: isUniquePlatform,
    });
  });

  it("rejects a social platform listed twice", async () => {
    const options = [...SOCIAL_PLATFORMS];
    const check = (value: string, socialLinks: { platform: string }[]) =>
      isUniquePlatform(value, {
        data: { socialLinks },
        options,
        required: true,
        req: { t: (key: string) => key },
      } as unknown as Parameters<SelectFieldSingleValidation>[1]);

    expect(
      await check("linkedin", [
        { platform: "linkedin" },
        { platform: "youtube" },
      ]),
    ).toBe(true);
    expect(
      await check("linkedin", [
        { platform: "linkedin" },
        { platform: "linkedin" },
      ]),
    ).toBe("Each platform can only be listed once.");
    expect(await check("tiktok", [{ platform: "tiktok" }])).not.toBe(true);
  });

  it("leaves brand and social fields under the collection's access rules", () => {
    const brand = field(TenantSettings, "brand") as { fields: Field[] };

    for (const candidate of [
      brand,
      ...fieldNames(brand.fields).map((name) => nested(brand.fields, name)),
      field(TenantSettings, "socialLinks"),
    ]) {
      expect(candidate).not.toHaveProperty("access");
    }
  });

  it("lets editors edit their tenant's settings but only Super Admins delete them", async () => {
    const settings = (await configured())("tenant-settings");

    expect(await call(settings, "update", editor)).toEqual({
      tenant: { in: [1] },
    });
    expect(await call(settings, "update", viewer)).toBe(false);
    expect(await call(settings, "delete", editor)).toBe(false);
    expect(await call(settings, "delete", superAdmin)).toBe(true);
  });
});

describe("media", () => {
  it("stays publicly readable for the website", async () => {
    const media = (await configured())("media");

    expect(await call(media, "read", null)).toBe(true);
  });
});

describe("consent-logs", () => {
  it("records only timestamp, policy version, related record, tenant and type", async () => {
    const logs = (await configured())("consent-logs");

    expect(fieldNames(logs.fields).sort()).toEqual(
      [
        "consentType",
        "policyVersion",
        "relatedRecordId",
        "tenant",
        "timestamp",
      ].sort(),
    );
  });

  it("can't be written or edited through the admin, only deleted by Super Admins", async () => {
    const logs = (await configured())("consent-logs");

    for (const as of [superAdmin, editor]) {
      expect(await call(logs, "create", as)).toBe(false);
      expect(await call(logs, "update", as)).toBe(false);
    }
    expect(await call(logs, "delete", editor)).toBe(false);
    expect(await call(logs, "delete", superAdmin)).toBe(true);
  });
});

describe("ir-documents", () => {
  it("is a PDF upload with the IR fields", () => {
    expect(IrDocuments.upload).toMatchObject({
      mimeTypes: ["application/pdf"],
    });
    const dataFields = IrDocuments.fields.filter(({ type }) => type !== "ui");
    expect(fieldNames(dataFields)).toEqual([
      "title",
      "documentType",
      "firstPublishedAt",
      "lastPurgeStatus",
      "lastPurgeAt",
      "locale",
      "publishedDate",
      "coverImage",
      "coverGenerated",
      "summary",
      "filesize",
      "_status",
      "updatedBy",
      "uploadedBy",
      "trashedBy",
    ]);
    expect(
      fieldNames(IrDocuments.fields.filter(({ type }) => type === "ui")),
    ).toEqual([
      "detailsHeading",
      "displayHeading",
      "coverFallback",
      "readyToPublish",
      "disclosureTiming",
      "versionInfo",
      "moveToTrash",
    ]);
  });

  it("reaches the display heading and cover fallback around the cover", () => {
    const names = IrDocuments.fields.map(
      (field) => (field as { name?: string }).name,
    );
    const cover = names.indexOf("coverImage");
    expect(names[cover - 1]).toBe("displayHeading");
    expect(names[cover + 1]).toBe("coverFallback");
    const parts = (name: string) =>
      (
        IrDocuments.fields.find(
          (field) => (field as { name?: string }).name === name,
        ) as { admin: { components: { Field: string } } }
      ).admin.components.Field;
    expect(parts("displayHeading")).toBe(
      "/admin/components/ir/IrEditorParts#DisplayHeading",
    );
    expect(parts("coverFallback")).toBe(
      "/admin/components/ir/IrEditorParts#CoverFallback",
    );
  });

  it("is editable by Tenant Editors, read-only for Tenant Viewers", async () => {
    const documents = (await configured())("ir-documents");

    expect(await call(documents, "create", editor)).toEqual({
      tenant: { in: [1] },
    });
    expect(await call(documents, "create", viewer)).toBe(false);
  });
});

describe("documents", () => {
  it("is editable by Tenant Editors of their own tenant, read-only for Viewers", async () => {
    const documents = (await configured())("documents");

    expect(await call(documents, "create", editor)).toEqual({
      tenant: { in: [1] },
    });
    expect(await call(documents, "update", editor)).toEqual({
      tenant: { in: [1] },
    });
    expect(await call(documents, "create", viewer)).toBe(false);
    expect(await call(documents, "update", viewer)).toBe(false);
    expect(await call(documents, "read", viewer)).toEqual({
      tenant: { in: [1] },
    });
    expect(await call(documents, "create", superAdmin)).toBe(true);
    expect(await call(documents, "read", superAdmin)).toBe(true);
  });
});

describe("cv-submissions", () => {
  it("has the application, notification and sync fields", () => {
    expect(fieldNames(CvSubmissions.fields)).toEqual([
      "submissionId",
      "applicantName",
      "email",
      "phone",
      "position",
      "coverLetter",
      "resumeFileKey",
      "submittedAt",
      "status",
      "statusChangedBy",
      "statusChangedAt",
      ...SYSTEM_MANAGED,
    ]);
  });

  it("keys submissions on a unique submissionId", () => {
    expect(field(CvSubmissions, "submissionId")).toMatchObject({
      type: "text",
      unique: true,
      required: true,
    });
  });

  it("references the résumé by storage key, not an upload field (FR-CMS-16)", () => {
    expect(field(CvSubmissions, "resumeFileKey")).toMatchObject({
      type: "text",
    });
    expect(
      CvSubmissions.fields.filter(
        (candidate) =>
          candidate.type === "upload" ||
          (candidate.type === "relationship" &&
            (candidate as RelationshipField).relationTo === "media"),
      ),
    ).toEqual([]);
    expect(CvSubmissions.upload).toBeUndefined();
  });

  it("lists applications the way recruiters triage them (TRD-UI §6.3)", () => {
    expect(CvSubmissions.admin?.listSearchableFields).toEqual([
      "applicantName",
      "email",
    ]);
    expect(CvSubmissions.admin?.defaultColumns).toEqual([
      "applicantName",
      "position",
      "status",
      "submittedAt",
      "applicantNotifiedAt",
      "externalSyncStatus",
    ]);
    expect(CvSubmissions.admin?.components?.beforeListTable).toEqual([
      expect.stringMatching(/StatusTabs$/),
      expect.stringMatching(/CvToolbar$/),
      expect.stringMatching(/EmptyState$/),
    ]);
    expect(CvSubmissions.admin?.components?.afterListTable).toEqual([
      expect.stringMatching(/CvListFooter$/),
    ]);
    expect(CvSubmissions.enableQueryPresets).toBe(true);
    expect(CvSubmissions.admin?.pagination).toEqual({
      defaultLimit: 20,
      limits: [20, 50, 100],
    });
    expect(CvSubmissions.admin?.groupBy).toBeUndefined();
    const cell = (name: string) =>
      (field(CvSubmissions, name).admin as { components?: { Cell?: string } })
        .components?.Cell;
    expect(cell("applicantName")).toMatch(/ApplicantCell$/);
    expect(cell("status")).toMatch(/StatusPill$/);
    expect(cell("applicantNotifiedAt")).toMatch(/EmailsCell$/);
    expect(cell("externalSyncStatus")).toMatch(/SyncCell$/);
  });

  it("keeps system-managed fields read-only for every role", async () => {
    const submissions = (await configured())("cv-submissions");

    for (const name of SYSTEM_MANAGED) {
      expect(field(submissions, name)).toMatchObject({
        admin: { readOnly: true },
      });
      for (const as of [superAdmin, editor, viewer]) {
        expect(fieldAllows(submissions, name, "create", as)).toBe(false);
        expect(fieldAllows(submissions, name, "update", as)).toBe(false);
      }
    }
  });

  it("lets Tenant Editors move an application's status", async () => {
    const submissions = (await configured())("cv-submissions");

    expect(fieldAllows(submissions, "status", "update", editor)).toBe(true);
    expect(await call(submissions, "update", editor)).toEqual({
      tenant: { in: [1] },
    });
    expect(await call(submissions, "update", viewer)).toBe(false);
  });

  it("is only ever created by the CV consumer", async () => {
    const submissions = (await configured())("cv-submissions");

    for (const as of [superAdmin, editor]) {
      expect(await call(submissions, "create", as)).toBe(false);
    }
    expect(await call(submissions, "delete", editor)).toBe(false);
    expect(await call(submissions, "delete", superAdmin)).toBe(true);
  });
});

describe("contact-submissions", () => {
  const SYSTEM_FIELDS = [
    "submissionId",
    "fullName",
    "company",
    "workEmail",
    "phone",
    "message",
    "locale",
    "submittedAt",
    "teamNotifiedAt",
    "senderNotifiedAt",
  ];

  it("has the contract fields and limits", () => {
    expect(fieldNames(ContactSubmissions.fields)).toEqual(SYSTEM_FIELDS);
    expect(field(ContactSubmissions, "submissionId")).toMatchObject({
      unique: true,
      index: true,
    });
    for (const [name, max] of Object.entries(CONTACT_FIELD_LIMITS)) {
      expect(field(ContactSubmissions, name)).toMatchObject({
        maxLength: max,
      });
    }
    expect(field(ContactSubmissions, "locale")).toMatchObject({
      options: ["en", "id"],
    });
    expect(ContactSubmissions.versions).toBeUndefined();
    expect(ContactSubmissions.trash).toBeUndefined();
  });

  it("keeps every field read-only for every role", async () => {
    const submissions = (await configured())("contact-submissions");

    for (const name of SYSTEM_FIELDS) {
      expect(field(submissions, name)).toMatchObject({
        admin: { readOnly: true },
      });
      for (const as of [superAdmin, editor, viewer]) {
        expect(fieldAllows(submissions, name, "create", as)).toBe(false);
        expect(fieldAllows(submissions, name, "update", as)).toBe(false);
      }
    }
  });

  it("is readable by every role, scoped to their companies", async () => {
    const submissions = (await configured())("contact-submissions");

    for (const as of [superAdmin, editor, viewer]) {
      expect(await call(submissions, "read", as)).toBeTruthy();
    }
    expect(await call(submissions, "read", null)).toBeFalsy();
    expect(
      submissions.fields.some((f) => "name" in f && f.name === "tenant"),
    ).toBe(true);
  });

  it("can't be created or updated by anyone, only deleted by Super Admins", async () => {
    const submissions = (await configured())("contact-submissions");

    for (const as of [superAdmin, editor, viewer]) {
      expect(await call(submissions, "create", as)).toBe(false);
      expect(await call(submissions, "update", as)).toBe(false);
    }
    expect(await call(submissions, "delete", editor)).toBe(false);
    expect(await call(submissions, "delete", viewer)).toBe(false);
    expect(await call(submissions, "delete", superAdmin)).toBe(true);
  });
});
