import type { TenantSlug } from "@dilm/shared-types";
import type { Payload } from "payload";

import {
  IR_DOCUMENT_TYPE_OPTIONS,
  type IrDocumentType,
} from "../irDocumentTypes";
import { SKIP_COVER_GENERATION } from "../uploads/irCover";
import { legalName } from "./pageContent";

type Outcomes = Record<string, "created" | "skipped">;

export const SEEDED_IR_COUNTS: Record<IrDocumentType, number> = {
  "public-disclosure": 12,
  "annual-report": 6,
  "quarterly-report": 6,
  "audited-financial": 6,
  news: 6,
  "sustainability-report": 6,
};

const LOCALES = ["en", "id"] as const;

export function irSeedTitle(
  company: string,
  type: IrDocumentType,
  locale: string,
  index: number,
): string {
  const label =
    IR_DOCUMENT_TYPE_OPTIONS.find((option) => option.value === type)?.label ??
    type;
  return `${company} ${label} ${index} (${locale.toUpperCase()})`;
}

export function irSeedDate(index: number): string {
  const month = 12 - ((index - 1) % 12);
  const year = 2026 - Math.floor((index - 1) / 12);
  return `${year}-${String(month).padStart(2, "0")}-15T00:00:00.000Z`;
}

export function irSeedPdf(title: string): Buffer {
  const text = title.replace(/[()\\]/g, "");
  const stream = `BT /F1 18 Tf 72 720 Td (${text}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let body = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(body.length);
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets)
    body += `${String(offset).padStart(10, "0")} 00000 n \n`;
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(body, "latin1");
}

export async function ensureIrDocuments(
  payload: Payload,
  slug: TenantSlug,
  tenant: number,
  outcomes: Outcomes,
): Promise<void> {
  const company = legalName(slug);
  for (const locale of LOCALES) {
    for (const { value: type } of IR_DOCUMENT_TYPE_OPTIONS) {
      for (let index = 1; index <= SEEDED_IR_COUNTS[type]; index += 1) {
        const title = irSeedTitle(company, type, locale, index);
        const label = `ir-documents:${slug}:${locale}:${type}:${index}`;
        const { docs } = await payload.find({
          collection: "ir-documents",
          where: {
            and: [{ title: { equals: title } }, { tenant: { equals: tenant } }],
          },
          limit: 1,
          depth: 0,
          trash: true,
          draft: true,
        });
        if (docs[0]) {
          outcomes[label] = "skipped";
          continue;
        }
        const data = irSeedPdf(title);
        await payload.create({
          collection: "ir-documents",
          depth: 0,
          draft: false,
          context: { [SKIP_COVER_GENERATION]: true },
          data: {
            tenant,
            title,
            documentType: type,
            locale,
            publishedDate: irSeedDate(index),
            summary: `${title}.`,
            _status: "published",
          } as never,
          file: {
            data,
            mimetype: "application/pdf",
            name: `${type}-${locale}-${index}.pdf`,
            size: data.length,
          },
        });
        outcomes[label] = "created";
      }
    }
  }
}
