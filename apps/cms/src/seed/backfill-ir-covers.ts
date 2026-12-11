import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getPayload } from "payload";

import { getRuntimeConfig } from "@dilm/runtime-config";

import config from "../payload.config";
import { PUBLIC_BUCKET_PREFIXES } from "../storage";
import { SKIP_COVER_GENERATION, createCoverMedia } from "../uploads/irCover";

const dryRun = process.argv.includes("--dry-run");

const { storage } = await getRuntimeConfig();
const override = storage.endpointOverride;
const s3 = new S3Client({
  region: storage.region,
  ...(override && {
    endpoint: override.url,
    credentials: override.credentials,
    forcePathStyle: true,
  }),
});

const payload = await getPayload({ config });
let created = 0;
let failed = 0;
let skippedDrafts = 0;

const { docs: pending } = await payload.find({
  collection: "ir-documents",
  where: { coverImage: { exists: false } },
  limit: 0,
  pagination: false,
  depth: 0,
  overrideAccess: true,
  select: { filename: true, title: true, tenant: true, _status: true },
});

for (const doc of pending) {
  if (!doc.filename) continue;
  const { docs: latest } = await payload.find({
    collection: "ir-documents",
    where: { id: { equals: doc.id } },
    draft: true,
    limit: 1,
    depth: 0,
    overrideAccess: true,
    select: { _status: true },
  });
  if (latest[0]?._status === "draft" && doc._status === "published") {
    skippedDrafts += 1;
    payload.logger.info(
      `skipping ${doc.id} ${doc.filename}: it has unpublished draft edits`,
    );
    continue;
  }
  if (dryRun) {
    payload.logger.info(`would create a cover for ${doc.id} ${doc.filename}`);
    created += 1;
    continue;
  }
  try {
    const object = await s3.send(
      new GetObjectCommand({
        Bucket: storage.publicBucket,
        Key: `${PUBLIC_BUCKET_PREFIXES["ir-documents"]}/${doc.filename}`,
      }),
    );
    const coverImage = await createCoverMedia(payload, {
      pdf: await object.Body!.transformToByteArray(),
      title: doc.title,
      filename: doc.filename,
      tenant: doc.tenant,
    });
    await payload.update({
      collection: "ir-documents",
      id: doc.id,
      data: { coverImage, coverGenerated: true, _status: doc._status },
      context: { [SKIP_COVER_GENERATION]: true },
      draft: false,
      overrideAccess: true,
    });
    created += 1;
  } catch (error) {
    failed += 1;
    payload.logger.error(
      `ir-document ${doc.id} ${doc.filename}: ${String(error)}`,
    );
  }
}

payload.logger.info(
  `${dryRun ? "would create" : "created"} ${created} covers, ${failed} failed, ${skippedDrafts} skipped for unpublished draft edits`,
);
await payload.destroy();
process.exit(failed > 0 ? 1 : 0);
