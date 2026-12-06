import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_ird_layout" AS ENUM('list', 'grid');
  CREATE TYPE "public"."enum___pages_v_ird_v_layout" AS ENUM('list', 'grid');
  CREATE TYPE "public"."enum_shared_pages_ird_layout" AS ENUM('list', 'grid');
  CREATE TYPE "public"."enum___shared_pages_v_ird_v_layout" AS ENUM('list', 'grid');
  CREATE TYPE "public"."enum_detail_templates_ird_layout" AS ENUM('list', 'grid');
  CREATE TYPE "public"."enum___detail_templates_v_ird_v_layout" AS ENUM('list', 'grid');
  CREATE TYPE "public"."enum_shared_detail_templates_ird_layout" AS ENUM('list', 'grid');
  CREATE TYPE "public"."enum___shared_detail_templates_v_ird_v_layout" AS ENUM('list', 'grid');
  ALTER TABLE "pages_ird" ALTER COLUMN "page_size" DROP DEFAULT;
  ALTER TABLE "__pages_v_ird_v" ALTER COLUMN "page_size" DROP DEFAULT;
  ALTER TABLE "shared_pages_ird" ALTER COLUMN "page_size" DROP DEFAULT;
  ALTER TABLE "__shared_pages_v_ird_v" ALTER COLUMN "page_size" DROP DEFAULT;
  ALTER TABLE "detail_templates_ird" ALTER COLUMN "page_size" DROP DEFAULT;
  ALTER TABLE "__detail_templates_v_ird_v" ALTER COLUMN "page_size" DROP DEFAULT;
  ALTER TABLE "shared_detail_templates_ird" ALTER COLUMN "page_size" DROP DEFAULT;
  ALTER TABLE "__shared_detail_templates_v_ird_v" ALTER COLUMN "page_size" DROP DEFAULT;
  ALTER TABLE "pages_ird" ADD COLUMN "layout" "enum_pages_ird_layout" DEFAULT 'list';
  ALTER TABLE "__pages_v_ird_v" ADD COLUMN "layout" "enum___pages_v_ird_v_layout" DEFAULT 'list';
  ALTER TABLE "shared_pages_ird" ADD COLUMN "layout" "enum_shared_pages_ird_layout" DEFAULT 'list';
  ALTER TABLE "__shared_pages_v_ird_v" ADD COLUMN "layout" "enum___shared_pages_v_ird_v_layout" DEFAULT 'list';
  ALTER TABLE "detail_templates_ird" ADD COLUMN "layout" "enum_detail_templates_ird_layout" DEFAULT 'list';
  ALTER TABLE "__detail_templates_v_ird_v" ADD COLUMN "layout" "enum___detail_templates_v_ird_v_layout" DEFAULT 'list';
  ALTER TABLE "shared_detail_templates_ird" ADD COLUMN "layout" "enum_shared_detail_templates_ird_layout" DEFAULT 'list';
  ALTER TABLE "__shared_detail_templates_v_ird_v" ADD COLUMN "layout" "enum___shared_detail_templates_v_ird_v_layout" DEFAULT 'list';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_ird" ALTER COLUMN "page_size" SET DEFAULT 5;
  ALTER TABLE "__pages_v_ird_v" ALTER COLUMN "page_size" SET DEFAULT 5;
  ALTER TABLE "shared_pages_ird" ALTER COLUMN "page_size" SET DEFAULT 5;
  ALTER TABLE "__shared_pages_v_ird_v" ALTER COLUMN "page_size" SET DEFAULT 5;
  ALTER TABLE "detail_templates_ird" ALTER COLUMN "page_size" SET DEFAULT 5;
  ALTER TABLE "__detail_templates_v_ird_v" ALTER COLUMN "page_size" SET DEFAULT 5;
  ALTER TABLE "shared_detail_templates_ird" ALTER COLUMN "page_size" SET DEFAULT 5;
  ALTER TABLE "__shared_detail_templates_v_ird_v" ALTER COLUMN "page_size" SET DEFAULT 5;
  ALTER TABLE "pages_ird" DROP COLUMN "layout";
  ALTER TABLE "__pages_v_ird_v" DROP COLUMN "layout";
  ALTER TABLE "shared_pages_ird" DROP COLUMN "layout";
  ALTER TABLE "__shared_pages_v_ird_v" DROP COLUMN "layout";
  ALTER TABLE "detail_templates_ird" DROP COLUMN "layout";
  ALTER TABLE "__detail_templates_v_ird_v" DROP COLUMN "layout";
  ALTER TABLE "shared_detail_templates_ird" DROP COLUMN "layout";
  ALTER TABLE "__shared_detail_templates_v_ird_v" DROP COLUMN "layout";
  DROP TYPE "public"."enum_pages_ird_layout";
  DROP TYPE "public"."enum___pages_v_ird_v_layout";
  DROP TYPE "public"."enum_shared_pages_ird_layout";
  DROP TYPE "public"."enum___shared_pages_v_ird_v_layout";
  DROP TYPE "public"."enum_detail_templates_ird_layout";
  DROP TYPE "public"."enum___detail_templates_v_ird_v_layout";
  DROP TYPE "public"."enum_shared_detail_templates_ird_layout";
  DROP TYPE "public"."enum___shared_detail_templates_v_ird_v_layout";`)
}
