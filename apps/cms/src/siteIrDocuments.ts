import type { Payload } from "payload";

import {
  IR_DOCUMENT_TYPES,
  type IrDocumentType,
  type SiteIrDocument,
  type SiteIrDocuments,
  type SiteScope,
} from "@dilm/shared-types";

import { SITE_READ_CONTEXT } from "./access";
import {
  PUBLISHED_ONLY,
  parseSiteScope,
  siteError,
  siteOk,
  tenantIdOf,
} from "./siteApi";
import type { Media } from "./payload-types";
import { toSiteMedia } from "./siteLayout";

type StoredDocument = {
  id: number;
  title?: string | null;
  documentType?: string | null;
  publishedDate?: string | null;
  summary?: string | null;
  coverImage?: number | Media | null;
  url?: string | null;
  filename?: string | null;
  filesize?: number | null;
};

export async function readSiteIrDocuments(
  payload: Payload,
  scope: SiteScope,
  types: IrDocumentType[],
): Promise<SiteIrDocuments> {
  const tenantId = await tenantIdOf(payload, scope.tenant);
  if (tenantId === null) return { ...scope, types, items: [] };
  const { docs } = await payload.find({
    collection: "ir-documents",
    where: {
      and: [
        PUBLISHED_ONLY,
        { tenant: { equals: tenantId } },
        { locale: { equals: scope.locale } },
        { documentType: { in: types } },
      ],
    } as never,
    sort: ["-publishedDate", "-id"],
    select: {
      title: true,
      documentType: true,
      publishedDate: true,
      summary: true,
      coverImage: true,
      url: true,
      filename: true,
      filesize: true,
    },
    populate: {
      media: {
        alt: true,
        url: true,
        filename: true,
        mimeType: true,
        width: true,
        height: true,
        sizes: true,
        deletedAt: true,
      },
    } as never,
    draft: false,
    trash: false,
    depth: 1,
    pagination: false,
    overrideAccess: false,
    context: SITE_READ_CONTEXT,
  });
  const items = (docs as unknown as StoredDocument[]).flatMap(
    (doc): SiteIrDocument[] =>
      doc.title && doc.documentType && doc.publishedDate
        ? [
            {
              id: doc.id,
              title: doc.title,
              documentType: doc.documentType as IrDocumentType,
              publishedDate: doc.publishedDate,
              summary: doc.summary || null,
              coverImage:
                typeof doc.coverImage === "object" && doc.coverImage
                  ? toSiteMedia(doc.coverImage)
                  : null,
              url: doc.url ?? null,
              filename: doc.filename ?? null,
              filesize: doc.filesize ?? null,
            },
          ]
        : [],
  );
  return { ...scope, types, items };
}

export function parseIrTypes(
  params: URLSearchParams,
): IrDocumentType[] | Response {
  const listed = params.get("types")?.split(",") ?? [];
  const known = IR_DOCUMENT_TYPES as readonly string[];
  const unknown = listed.filter((type) => !known.includes(type));
  if (listed.length === 0 || listed[0] === "") {
    return siteError("bad-request", "types is required.");
  }
  if (unknown.length > 0) {
    return siteError(
      "bad-request",
      `types must be known document types; unknown: ${unknown.join(", ")}.`,
    );
  }
  return [...new Set(listed)] as IrDocumentType[];
}

export async function handleSiteIrDocuments(
  request: Request,
  connect: () => Promise<Payload>,
): Promise<Response> {
  const url = new URL(request.url);
  const scope = parseSiteScope(url);
  if (scope instanceof Response) return scope;
  const types = parseIrTypes(url.searchParams);
  if (types instanceof Response) return types;
  try {
    return siteOk(await readSiteIrDocuments(await connect(), scope, types));
  } catch (error) {
    console.error("The site investor documents read failed", error);
    return siteError("unavailable", "The CMS could not answer.");
  }
}
