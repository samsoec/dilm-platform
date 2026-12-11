import { PDFiumLibrary } from "@hyzyla/pdfium/inline";
import sharp from "sharp";
import type {
  CollectionBeforeChangeHook,
  Payload,
  PayloadRequest,
} from "payload";

export const COVER_WIDTH = 800;

export async function renderFirstPage(pdf: Uint8Array): Promise<Buffer> {
  const library = await PDFiumLibrary.init({ disableBase64Warning: true });
  try {
    const document = await library.loadDocument(pdf);
    try {
      const page = document.getPage(0);
      return Buffer.from(
        await page
          .render({
            width: COVER_WIDTH,
            render: ({ data, width, height }) =>
              sharp(data, { raw: { width, height, channels: 4 } })
                .jpeg({ quality: 82 })
                .toBuffer(),
          })
          .then((rendered) => rendered.data),
      );
    } finally {
      document.destroy();
    }
  } finally {
    library.destroy();
  }
}

type CoverRef = number | string | { id: number | string } | null | undefined;

function refId(ref: CoverRef): number | string | null {
  if (ref === null || ref === undefined) return null;
  return typeof ref === "object" ? ref.id : ref;
}

function refTenant(tenant: unknown): number | string | undefined {
  const id = refId(tenant as CoverRef);
  return id ?? undefined;
}

export async function createCoverMedia(
  payload: Payload,
  options: {
    pdf: Uint8Array;
    title: string;
    filename: string;
    tenant: unknown;
    req?: Partial<PayloadRequest>;
  },
): Promise<number> {
  const image = await renderFirstPage(options.pdf);
  const base = options.filename.replace(/\.pdf$/i, "");
  const media = await payload.create({
    collection: "media",
    data: { alt: options.title, tenant: refTenant(options.tenant) } as never,
    file: {
      data: image,
      mimetype: "image/jpeg",
      name: `${base}-cover.jpg`,
      size: image.length,
    },
    overrideAccess: true,
  });
  return media.id;
}

export const generateCover: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req,
}) => {
  const next = { ...data };
  const chosen = refId(next.coverImage);
  const previous = refId(originalDoc?.coverImage);
  if (next.coverImage !== undefined && chosen !== previous) {
    next.coverGenerated = false;
    return next;
  }
  const file = req.file;
  if (!file?.data || file.mimetype !== "application/pdf") return next;
  const current = chosen ?? previous;
  const generated = next.coverGenerated ?? originalDoc?.coverGenerated;
  if (current !== null && !generated) return next;
  try {
    const id = await createCoverMedia(req.payload, {
      pdf: file.data,
      title: next.title ?? originalDoc?.title ?? "Report",
      filename: file.name,
      tenant: next.tenant ?? originalDoc?.tenant,
    });
    next.coverImage = id;
    next.coverGenerated = true;
  } catch (error) {
    req.payload.logger.error(
      { err: error },
      "Could not generate a cover from the PDF's first page; the document is saved without one.",
    );
  }
  return next;
};
