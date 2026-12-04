import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_pl_locales" ADD COLUMN "no_posts_state_title" varchar;
  ALTER TABLE "pages_pl_locales" ADD COLUMN "no_posts_state_description" varchar;
  ALTER TABLE "__pages_v_pl_v_locales" ADD COLUMN "no_posts_state_title" varchar;
  ALTER TABLE "__pages_v_pl_v_locales" ADD COLUMN "no_posts_state_description" varchar;
  ALTER TABLE "shared_pages_pl_locales" ADD COLUMN "no_posts_state_title" varchar;
  ALTER TABLE "shared_pages_pl_locales" ADD COLUMN "no_posts_state_description" varchar;
  ALTER TABLE "__shared_pages_v_pl_v_locales" ADD COLUMN "no_posts_state_title" varchar;
  ALTER TABLE "__shared_pages_v_pl_v_locales" ADD COLUMN "no_posts_state_description" varchar;
  ALTER TABLE "detail_templates_pl_locales" ADD COLUMN "no_posts_state_title" varchar;
  ALTER TABLE "detail_templates_pl_locales" ADD COLUMN "no_posts_state_description" varchar;
  ALTER TABLE "__detail_templates_v_pl_v_locales" ADD COLUMN "no_posts_state_title" varchar;
  ALTER TABLE "__detail_templates_v_pl_v_locales" ADD COLUMN "no_posts_state_description" varchar;
  ALTER TABLE "shared_detail_templates_pl_locales" ADD COLUMN "no_posts_state_title" varchar;
  ALTER TABLE "shared_detail_templates_pl_locales" ADD COLUMN "no_posts_state_description" varchar;
  ALTER TABLE "__shared_detail_templates_v_pl_v_locales" ADD COLUMN "no_posts_state_title" varchar;
  ALTER TABLE "__shared_detail_templates_v_pl_v_locales" ADD COLUMN "no_posts_state_description" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_pl_locales" DROP COLUMN "no_posts_state_title";
  ALTER TABLE "pages_pl_locales" DROP COLUMN "no_posts_state_description";
  ALTER TABLE "__pages_v_pl_v_locales" DROP COLUMN "no_posts_state_title";
  ALTER TABLE "__pages_v_pl_v_locales" DROP COLUMN "no_posts_state_description";
  ALTER TABLE "shared_pages_pl_locales" DROP COLUMN "no_posts_state_title";
  ALTER TABLE "shared_pages_pl_locales" DROP COLUMN "no_posts_state_description";
  ALTER TABLE "__shared_pages_v_pl_v_locales" DROP COLUMN "no_posts_state_title";
  ALTER TABLE "__shared_pages_v_pl_v_locales" DROP COLUMN "no_posts_state_description";
  ALTER TABLE "detail_templates_pl_locales" DROP COLUMN "no_posts_state_title";
  ALTER TABLE "detail_templates_pl_locales" DROP COLUMN "no_posts_state_description";
  ALTER TABLE "__detail_templates_v_pl_v_locales" DROP COLUMN "no_posts_state_title";
  ALTER TABLE "__detail_templates_v_pl_v_locales" DROP COLUMN "no_posts_state_description";
  ALTER TABLE "shared_detail_templates_pl_locales" DROP COLUMN "no_posts_state_title";
  ALTER TABLE "shared_detail_templates_pl_locales" DROP COLUMN "no_posts_state_description";
  ALTER TABLE "__shared_detail_templates_v_pl_v_locales" DROP COLUMN "no_posts_state_title";
  ALTER TABLE "__shared_detail_templates_v_pl_v_locales" DROP COLUMN "no_posts_state_description";`)
}
