import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_jli_locales" ADD COLUMN "no_match_title" varchar;
  ALTER TABLE "pages_jli_locales" ADD COLUMN "no_match_description" varchar;
  ALTER TABLE "pages_jli_locales" ADD COLUMN "no_match_reset_label" varchar;
  ALTER TABLE "pages_jli_locales" ADD COLUMN "no_jobs_title" varchar;
  ALTER TABLE "pages_jli_locales" ADD COLUMN "no_jobs_description" varchar;
  ALTER TABLE "__pages_v_jli_v_locales" ADD COLUMN "no_match_title" varchar;
  ALTER TABLE "__pages_v_jli_v_locales" ADD COLUMN "no_match_description" varchar;
  ALTER TABLE "__pages_v_jli_v_locales" ADD COLUMN "no_match_reset_label" varchar;
  ALTER TABLE "__pages_v_jli_v_locales" ADD COLUMN "no_jobs_title" varchar;
  ALTER TABLE "__pages_v_jli_v_locales" ADD COLUMN "no_jobs_description" varchar;
  ALTER TABLE "shared_pages_jli_locales" ADD COLUMN "no_match_title" varchar;
  ALTER TABLE "shared_pages_jli_locales" ADD COLUMN "no_match_description" varchar;
  ALTER TABLE "shared_pages_jli_locales" ADD COLUMN "no_match_reset_label" varchar;
  ALTER TABLE "shared_pages_jli_locales" ADD COLUMN "no_jobs_title" varchar;
  ALTER TABLE "shared_pages_jli_locales" ADD COLUMN "no_jobs_description" varchar;
  ALTER TABLE "__shared_pages_v_jli_v_locales" ADD COLUMN "no_match_title" varchar;
  ALTER TABLE "__shared_pages_v_jli_v_locales" ADD COLUMN "no_match_description" varchar;
  ALTER TABLE "__shared_pages_v_jli_v_locales" ADD COLUMN "no_match_reset_label" varchar;
  ALTER TABLE "__shared_pages_v_jli_v_locales" ADD COLUMN "no_jobs_title" varchar;
  ALTER TABLE "__shared_pages_v_jli_v_locales" ADD COLUMN "no_jobs_description" varchar;
  ALTER TABLE "detail_templates_jli_locales" ADD COLUMN "no_match_title" varchar;
  ALTER TABLE "detail_templates_jli_locales" ADD COLUMN "no_match_description" varchar;
  ALTER TABLE "detail_templates_jli_locales" ADD COLUMN "no_match_reset_label" varchar;
  ALTER TABLE "detail_templates_jli_locales" ADD COLUMN "no_jobs_title" varchar;
  ALTER TABLE "detail_templates_jli_locales" ADD COLUMN "no_jobs_description" varchar;
  ALTER TABLE "__detail_templates_v_jli_v_locales" ADD COLUMN "no_match_title" varchar;
  ALTER TABLE "__detail_templates_v_jli_v_locales" ADD COLUMN "no_match_description" varchar;
  ALTER TABLE "__detail_templates_v_jli_v_locales" ADD COLUMN "no_match_reset_label" varchar;
  ALTER TABLE "__detail_templates_v_jli_v_locales" ADD COLUMN "no_jobs_title" varchar;
  ALTER TABLE "__detail_templates_v_jli_v_locales" ADD COLUMN "no_jobs_description" varchar;
  ALTER TABLE "shared_detail_templates_jli_locales" ADD COLUMN "no_match_title" varchar;
  ALTER TABLE "shared_detail_templates_jli_locales" ADD COLUMN "no_match_description" varchar;
  ALTER TABLE "shared_detail_templates_jli_locales" ADD COLUMN "no_match_reset_label" varchar;
  ALTER TABLE "shared_detail_templates_jli_locales" ADD COLUMN "no_jobs_title" varchar;
  ALTER TABLE "shared_detail_templates_jli_locales" ADD COLUMN "no_jobs_description" varchar;
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" ADD COLUMN "no_match_title" varchar;
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" ADD COLUMN "no_match_description" varchar;
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" ADD COLUMN "no_match_reset_label" varchar;
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" ADD COLUMN "no_jobs_title" varchar;
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" ADD COLUMN "no_jobs_description" varchar;
  ALTER TABLE "pages_jli_locales" DROP COLUMN "empty_text";
  ALTER TABLE "__pages_v_jli_v_locales" DROP COLUMN "empty_text";
  ALTER TABLE "shared_pages_jli_locales" DROP COLUMN "empty_text";
  ALTER TABLE "__shared_pages_v_jli_v_locales" DROP COLUMN "empty_text";
  ALTER TABLE "detail_templates_jli_locales" DROP COLUMN "empty_text";
  ALTER TABLE "__detail_templates_v_jli_v_locales" DROP COLUMN "empty_text";
  ALTER TABLE "shared_detail_templates_jli_locales" DROP COLUMN "empty_text";
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" DROP COLUMN "empty_text";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_jli_locales" ADD COLUMN "empty_text" varchar;
  ALTER TABLE "__pages_v_jli_v_locales" ADD COLUMN "empty_text" varchar;
  ALTER TABLE "shared_pages_jli_locales" ADD COLUMN "empty_text" varchar;
  ALTER TABLE "__shared_pages_v_jli_v_locales" ADD COLUMN "empty_text" varchar;
  ALTER TABLE "detail_templates_jli_locales" ADD COLUMN "empty_text" varchar;
  ALTER TABLE "__detail_templates_v_jli_v_locales" ADD COLUMN "empty_text" varchar;
  ALTER TABLE "shared_detail_templates_jli_locales" ADD COLUMN "empty_text" varchar;
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" ADD COLUMN "empty_text" varchar;
  ALTER TABLE "pages_jli_locales" DROP COLUMN "no_match_title";
  ALTER TABLE "pages_jli_locales" DROP COLUMN "no_match_description";
  ALTER TABLE "pages_jli_locales" DROP COLUMN "no_match_reset_label";
  ALTER TABLE "pages_jli_locales" DROP COLUMN "no_jobs_title";
  ALTER TABLE "pages_jli_locales" DROP COLUMN "no_jobs_description";
  ALTER TABLE "__pages_v_jli_v_locales" DROP COLUMN "no_match_title";
  ALTER TABLE "__pages_v_jli_v_locales" DROP COLUMN "no_match_description";
  ALTER TABLE "__pages_v_jli_v_locales" DROP COLUMN "no_match_reset_label";
  ALTER TABLE "__pages_v_jli_v_locales" DROP COLUMN "no_jobs_title";
  ALTER TABLE "__pages_v_jli_v_locales" DROP COLUMN "no_jobs_description";
  ALTER TABLE "shared_pages_jli_locales" DROP COLUMN "no_match_title";
  ALTER TABLE "shared_pages_jli_locales" DROP COLUMN "no_match_description";
  ALTER TABLE "shared_pages_jli_locales" DROP COLUMN "no_match_reset_label";
  ALTER TABLE "shared_pages_jli_locales" DROP COLUMN "no_jobs_title";
  ALTER TABLE "shared_pages_jli_locales" DROP COLUMN "no_jobs_description";
  ALTER TABLE "__shared_pages_v_jli_v_locales" DROP COLUMN "no_match_title";
  ALTER TABLE "__shared_pages_v_jli_v_locales" DROP COLUMN "no_match_description";
  ALTER TABLE "__shared_pages_v_jli_v_locales" DROP COLUMN "no_match_reset_label";
  ALTER TABLE "__shared_pages_v_jli_v_locales" DROP COLUMN "no_jobs_title";
  ALTER TABLE "__shared_pages_v_jli_v_locales" DROP COLUMN "no_jobs_description";
  ALTER TABLE "detail_templates_jli_locales" DROP COLUMN "no_match_title";
  ALTER TABLE "detail_templates_jli_locales" DROP COLUMN "no_match_description";
  ALTER TABLE "detail_templates_jli_locales" DROP COLUMN "no_match_reset_label";
  ALTER TABLE "detail_templates_jli_locales" DROP COLUMN "no_jobs_title";
  ALTER TABLE "detail_templates_jli_locales" DROP COLUMN "no_jobs_description";
  ALTER TABLE "__detail_templates_v_jli_v_locales" DROP COLUMN "no_match_title";
  ALTER TABLE "__detail_templates_v_jli_v_locales" DROP COLUMN "no_match_description";
  ALTER TABLE "__detail_templates_v_jli_v_locales" DROP COLUMN "no_match_reset_label";
  ALTER TABLE "__detail_templates_v_jli_v_locales" DROP COLUMN "no_jobs_title";
  ALTER TABLE "__detail_templates_v_jli_v_locales" DROP COLUMN "no_jobs_description";
  ALTER TABLE "shared_detail_templates_jli_locales" DROP COLUMN "no_match_title";
  ALTER TABLE "shared_detail_templates_jli_locales" DROP COLUMN "no_match_description";
  ALTER TABLE "shared_detail_templates_jli_locales" DROP COLUMN "no_match_reset_label";
  ALTER TABLE "shared_detail_templates_jli_locales" DROP COLUMN "no_jobs_title";
  ALTER TABLE "shared_detail_templates_jli_locales" DROP COLUMN "no_jobs_description";
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" DROP COLUMN "no_match_title";
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" DROP COLUMN "no_match_description";
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" DROP COLUMN "no_match_reset_label";
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" DROP COLUMN "no_jobs_title";
  ALTER TABLE "__shared_detail_templates_v_jli_v_locales" DROP COLUMN "no_jobs_description";`)
}
