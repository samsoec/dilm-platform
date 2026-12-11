import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getPayload } from "payload";

import { getRuntimeConfig } from "@dilm/runtime-config";

import config from "../payload.config";
import { PUBLIC_BUCKET_PREFIXES } from "../storage";
import { createCoverMedia } from "../uploads/irCover";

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
let page = 1;

for (;;) {
  const batch = await payload.find({
    collection: "ir-documents",
    where: { coverImage: { exists: false } },
    page,
    limit: 25,
    depth: 0,
    overrideAccess: true,
    pagination: true,
  });
  for (const doc of batch.docs) {
    if (!doc.filename) continue;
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
        data: { coverImage, coverGenerated: true },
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
  if (!batch.hasNextPage) break;
  page += 1;
}

payload.logger.info(
  `${dryRun ? "would create" : "created"} ${created} covers, ${failed} failed`,
);
await payload.destroy();
process.exit(failed > 0 ? 1 : 0);
