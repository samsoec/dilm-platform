import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_ird_locales" ADD COLUMN "empty_state_title" varchar;
  ALTER TABLE "pages_ird_locales" ADD COLUMN "empty_state_description" varchar;
  ALTER TABLE "__pages_v_ird_v_locales" ADD COLUMN "empty_state_title" varchar;
  ALTER TABLE "__pages_v_ird_v_locales" ADD COLUMN "empty_state_description" varchar;
  ALTER TABLE "shared_pages_ird_locales" ADD COLUMN "empty_state_title" varchar;
  ALTER TABLE "shared_pages_ird_locales" ADD COLUMN "empty_state_description" varchar;
  ALTER TABLE "__shared_pages_v_ird_v_locales" ADD COLUMN "empty_state_title" varchar;
  ALTER TABLE "__shared_pages_v_ird_v_locales" ADD COLUMN "empty_state_description" varchar;
  ALTER TABLE "detail_templates_ird_locales" ADD COLUMN "empty_state_title" varchar;
  ALTER TABLE "detail_templates_ird_locales" ADD COLUMN "empty_state_description" varchar;
  ALTER TABLE "__detail_templates_v_ird_v_locales" ADD COLUMN "empty_state_title" varchar;
  ALTER TABLE "__detail_templates_v_ird_v_locales" ADD COLUMN "empty_state_description" varchar;
  ALTER TABLE "shared_detail_templates_ird_locales" ADD COLUMN "empty_state_title" varchar;
  ALTER TABLE "shared_detail_templates_ird_locales" ADD COLUMN "empty_state_description" varchar;
  ALTER TABLE "__shared_detail_templates_v_ird_v_locales" ADD COLUMN "empty_state_title" varchar;
  ALTER TABLE "__shared_detail_templates_v_ird_v_locales" ADD COLUMN "empty_state_description" varchar;`)
  await db.execute(sql`
  UPDATE "pages_ird_locales" SET "empty_state_title" = 'No documents yet'
    WHERE "_locale" = 'en' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "pages_ird_locales" SET "empty_state_description" = 'Documents will be published here soon.'
    WHERE "_locale" = 'en' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "pages_ird_locales" SET "empty_state_title" = 'Belum ada dokumen'
    WHERE "_locale" = 'id' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "pages_ird_locales" SET "empty_state_description" = 'Dokumen akan segera diterbitkan di sini.'
    WHERE "_locale" = 'id' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "__pages_v_ird_v_locales" SET "empty_state_title" = 'No documents yet'
    WHERE "_locale" = 'en' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "__pages_v_ird_v_locales" SET "empty_state_description" = 'Documents will be published here soon.'
    WHERE "_locale" = 'en' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "__pages_v_ird_v_locales" SET "empty_state_title" = 'Belum ada dokumen'
    WHERE "_locale" = 'id' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "__pages_v_ird_v_locales" SET "empty_state_description" = 'Dokumen akan segera diterbitkan di sini.'
    WHERE "_locale" = 'id' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "shared_pages_ird_locales" SET "empty_state_title" = 'No documents yet'
    WHERE "_locale" = 'en' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "shared_pages_ird_locales" SET "empty_state_description" = 'Documents will be published here soon.'
    WHERE "_locale" = 'en' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "shared_pages_ird_locales" SET "empty_state_title" = 'Belum ada dokumen'
    WHERE "_locale" = 'id' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "shared_pages_ird_locales" SET "empty_state_description" = 'Dokumen akan segera diterbitkan di sini.'
    WHERE "_locale" = 'id' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "__shared_pages_v_ird_v_locales" SET "empty_state_title" = 'No documents yet'
    WHERE "_locale" = 'en' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "__shared_pages_v_ird_v_locales" SET "empty_state_description" = 'Documents will be published here soon.'
    WHERE "_locale" = 'en' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "__shared_pages_v_ird_v_locales" SET "empty_state_title" = 'Belum ada dokumen'
    WHERE "_locale" = 'id' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "__shared_pages_v_ird_v_locales" SET "empty_state_description" = 'Dokumen akan segera diterbitkan di sini.'
    WHERE "_locale" = 'id' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "detail_templates_ird_locales" SET "empty_state_title" = 'No documents yet'
    WHERE "_locale" = 'en' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "detail_templates_ird_locales" SET "empty_state_description" = 'Documents will be published here soon.'
    WHERE "_locale" = 'en' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "detail_templates_ird_locales" SET "empty_state_title" = 'Belum ada dokumen'
    WHERE "_locale" = 'id' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "detail_templates_ird_locales" SET "empty_state_description" = 'Dokumen akan segera diterbitkan di sini.'
    WHERE "_locale" = 'id' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "__detail_templates_v_ird_v_locales" SET "empty_state_title" = 'No documents yet'
    WHERE "_locale" = 'en' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "__detail_templates_v_ird_v_locales" SET "empty_state_description" = 'Documents will be published here soon.'
    WHERE "_locale" = 'en' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "__detail_templates_v_ird_v_locales" SET "empty_state_title" = 'Belum ada dokumen'
    WHERE "_locale" = 'id' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "__detail_templates_v_ird_v_locales" SET "empty_state_description" = 'Dokumen akan segera diterbitkan di sini.'
    WHERE "_locale" = 'id' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "shared_detail_templates_ird_locales" SET "empty_state_title" = 'No documents yet'
    WHERE "_locale" = 'en' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "shared_detail_templates_ird_locales" SET "empty_state_description" = 'Documents will be published here soon.'
    WHERE "_locale" = 'en' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "shared_detail_templates_ird_locales" SET "empty_state_title" = 'Belum ada dokumen'
    WHERE "_locale" = 'id' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "shared_detail_templates_ird_locales" SET "empty_state_description" = 'Dokumen akan segera diterbitkan di sini.'
    WHERE "_locale" = 'id' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "__shared_detail_templates_v_ird_v_locales" SET "empty_state_title" = 'No documents yet'
    WHERE "_locale" = 'en' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "__shared_detail_templates_v_ird_v_locales" SET "empty_state_description" = 'Documents will be published here soon.'
    WHERE "_locale" = 'en' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');
  UPDATE "__shared_detail_templates_v_ird_v_locales" SET "empty_state_title" = 'Belum ada dokumen'
    WHERE "_locale" = 'id' AND ("empty_state_title" IS NULL OR btrim("empty_state_title") = '');
  UPDATE "__shared_detail_templates_v_ird_v_locales" SET "empty_state_description" = 'Dokumen akan segera diterbitkan di sini.'
    WHERE "_locale" = 'id' AND ("empty_state_description" IS NULL OR btrim("empty_state_description") = '');`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_ird_locales" DROP COLUMN "empty_state_title";
  ALTER TABLE "pages_ird_locales" DROP COLUMN "empty_state_description";
  ALTER TABLE "__pages_v_ird_v_locales" DROP COLUMN "empty_state_title";
  ALTER TABLE "__pages_v_ird_v_locales" DROP COLUMN "empty_state_description";
  ALTER TABLE "shared_pages_ird_locales" DROP COLUMN "empty_state_title";
  ALTER TABLE "shared_pages_ird_locales" DROP COLUMN "empty_state_description";
  ALTER TABLE "__shared_pages_v_ird_v_locales" DROP COLUMN "empty_state_title";
  ALTER TABLE "__shared_pages_v_ird_v_locales" DROP COLUMN "empty_state_description";
  ALTER TABLE "detail_templates_ird_locales" DROP COLUMN "empty_state_title";
  ALTER TABLE "detail_templates_ird_locales" DROP COLUMN "empty_state_description";
  ALTER TABLE "__detail_templates_v_ird_v_locales" DROP COLUMN "empty_state_title";
  ALTER TABLE "__detail_templates_v_ird_v_locales" DROP COLUMN "empty_state_description";
  ALTER TABLE "shared_detail_templates_ird_locales" DROP COLUMN "empty_state_title";
  ALTER TABLE "shared_detail_templates_ird_locales" DROP COLUMN "empty_state_description";
  ALTER TABLE "__shared_detail_templates_v_ird_v_locales" DROP COLUMN "empty_state_title";
  ALTER TABLE "__shared_detail_templates_v_ird_v_locales" DROP COLUMN "empty_state_description";`)
}
