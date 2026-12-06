import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_eco_locales" ADD COLUMN "visit_label" varchar;
  ALTER TABLE "__pages_v_eco_v_locales" ADD COLUMN "visit_label" varchar;
  ALTER TABLE "shared_pages_eco_locales" ADD COLUMN "visit_label" varchar;
  ALTER TABLE "__shared_pages_v_eco_v_locales" ADD COLUMN "visit_label" varchar;
  ALTER TABLE "detail_templates_eco_locales" ADD COLUMN "visit_label" varchar;
  ALTER TABLE "__detail_templates_v_eco_v_locales" ADD COLUMN "visit_label" varchar;
  ALTER TABLE "shared_detail_templates_eco_locales" ADD COLUMN "visit_label" varchar;
  ALTER TABLE "__shared_detail_templates_v_eco_v_locales" ADD COLUMN "visit_label" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_eco_locales" DROP COLUMN "visit_label";
  ALTER TABLE "__pages_v_eco_v_locales" DROP COLUMN "visit_label";
  ALTER TABLE "shared_pages_eco_locales" DROP COLUMN "visit_label";
  ALTER TABLE "__shared_pages_v_eco_v_locales" DROP COLUMN "visit_label";
  ALTER TABLE "detail_templates_eco_locales" DROP COLUMN "visit_label";
  ALTER TABLE "__detail_templates_v_eco_v_locales" DROP COLUMN "visit_label";
  ALTER TABLE "shared_detail_templates_eco_locales" DROP COLUMN "visit_label";
  ALTER TABLE "__shared_detail_templates_v_eco_v_locales" DROP COLUMN "visit_label";`)
}
