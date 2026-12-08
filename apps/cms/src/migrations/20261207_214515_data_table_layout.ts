import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_dtbl_tbl_col" ADD COLUMN "width" numeric;
  ALTER TABLE "pages_dtbl_tbl_col" ADD COLUMN "align_right" boolean;
  ALTER TABLE "pages_dtbl_tbl" ADD COLUMN "highlight_labels" boolean;
  ALTER TABLE "pages_dtbl_tbl" ADD COLUMN "compact" boolean;
  ALTER TABLE "____pages_v_dtbl_v_tbl_v_col_v" ADD COLUMN "width" numeric;
  ALTER TABLE "____pages_v_dtbl_v_tbl_v_col_v" ADD COLUMN "align_right" boolean;
  ALTER TABLE "___pages_v_dtbl_v_tbl_v" ADD COLUMN "highlight_labels" boolean;
  ALTER TABLE "___pages_v_dtbl_v_tbl_v" ADD COLUMN "compact" boolean;
  ALTER TABLE "shared_pages_dtbl_tbl_col" ADD COLUMN "width" numeric;
  ALTER TABLE "shared_pages_dtbl_tbl_col" ADD COLUMN "align_right" boolean;
  ALTER TABLE "shared_pages_dtbl_tbl" ADD COLUMN "highlight_labels" boolean;
  ALTER TABLE "shared_pages_dtbl_tbl" ADD COLUMN "compact" boolean;
  ALTER TABLE "____shared_pages_v_dtbl_v_tbl_v_col_v" ADD COLUMN "width" numeric;
  ALTER TABLE "____shared_pages_v_dtbl_v_tbl_v_col_v" ADD COLUMN "align_right" boolean;
  ALTER TABLE "___shared_pages_v_dtbl_v_tbl_v" ADD COLUMN "highlight_labels" boolean;
  ALTER TABLE "___shared_pages_v_dtbl_v_tbl_v" ADD COLUMN "compact" boolean;
  ALTER TABLE "detail_templates_dtbl_tbl_col" ADD COLUMN "width" numeric;
  ALTER TABLE "detail_templates_dtbl_tbl_col" ADD COLUMN "align_right" boolean;
  ALTER TABLE "detail_templates_dtbl_tbl" ADD COLUMN "highlight_labels" boolean;
  ALTER TABLE "detail_templates_dtbl_tbl" ADD COLUMN "compact" boolean;
  ALTER TABLE "____detail_templates_v_dtbl_v_tbl_v_col_v" ADD COLUMN "width" numeric;
  ALTER TABLE "____detail_templates_v_dtbl_v_tbl_v_col_v" ADD COLUMN "align_right" boolean;
  ALTER TABLE "___detail_templates_v_dtbl_v_tbl_v" ADD COLUMN "highlight_labels" boolean;
  ALTER TABLE "___detail_templates_v_dtbl_v_tbl_v" ADD COLUMN "compact" boolean;
  ALTER TABLE "shared_detail_templates_dtbl_tbl_col" ADD COLUMN "width" numeric;
  ALTER TABLE "shared_detail_templates_dtbl_tbl_col" ADD COLUMN "align_right" boolean;
  ALTER TABLE "shared_detail_templates_dtbl_tbl" ADD COLUMN "highlight_labels" boolean;
  ALTER TABLE "shared_detail_templates_dtbl_tbl" ADD COLUMN "compact" boolean;
  ALTER TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_col_v" ADD COLUMN "width" numeric;
  ALTER TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_col_v" ADD COLUMN "align_right" boolean;
  ALTER TABLE "___shared_detail_templates_v_dtbl_v_tbl_v" ADD COLUMN "highlight_labels" boolean;
  ALTER TABLE "___shared_detail_templates_v_dtbl_v_tbl_v" ADD COLUMN "compact" boolean;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_dtbl_tbl_col" DROP COLUMN "width";
  ALTER TABLE "pages_dtbl_tbl_col" DROP COLUMN "align_right";
  ALTER TABLE "pages_dtbl_tbl" DROP COLUMN "highlight_labels";
  ALTER TABLE "pages_dtbl_tbl" DROP COLUMN "compact";
  ALTER TABLE "____pages_v_dtbl_v_tbl_v_col_v" DROP COLUMN "width";
  ALTER TABLE "____pages_v_dtbl_v_tbl_v_col_v" DROP COLUMN "align_right";
  ALTER TABLE "___pages_v_dtbl_v_tbl_v" DROP COLUMN "highlight_labels";
  ALTER TABLE "___pages_v_dtbl_v_tbl_v" DROP COLUMN "compact";
  ALTER TABLE "shared_pages_dtbl_tbl_col" DROP COLUMN "width";
  ALTER TABLE "shared_pages_dtbl_tbl_col" DROP COLUMN "align_right";
  ALTER TABLE "shared_pages_dtbl_tbl" DROP COLUMN "highlight_labels";
  ALTER TABLE "shared_pages_dtbl_tbl" DROP COLUMN "compact";
  ALTER TABLE "____shared_pages_v_dtbl_v_tbl_v_col_v" DROP COLUMN "width";
  ALTER TABLE "____shared_pages_v_dtbl_v_tbl_v_col_v" DROP COLUMN "align_right";
  ALTER TABLE "___shared_pages_v_dtbl_v_tbl_v" DROP COLUMN "highlight_labels";
  ALTER TABLE "___shared_pages_v_dtbl_v_tbl_v" DROP COLUMN "compact";
  ALTER TABLE "detail_templates_dtbl_tbl_col" DROP COLUMN "width";
  ALTER TABLE "detail_templates_dtbl_tbl_col" DROP COLUMN "align_right";
  ALTER TABLE "detail_templates_dtbl_tbl" DROP COLUMN "highlight_labels";
  ALTER TABLE "detail_templates_dtbl_tbl" DROP COLUMN "compact";
  ALTER TABLE "____detail_templates_v_dtbl_v_tbl_v_col_v" DROP COLUMN "width";
  ALTER TABLE "____detail_templates_v_dtbl_v_tbl_v_col_v" DROP COLUMN "align_right";
  ALTER TABLE "___detail_templates_v_dtbl_v_tbl_v" DROP COLUMN "highlight_labels";
  ALTER TABLE "___detail_templates_v_dtbl_v_tbl_v" DROP COLUMN "compact";
  ALTER TABLE "shared_detail_templates_dtbl_tbl_col" DROP COLUMN "width";
  ALTER TABLE "shared_detail_templates_dtbl_tbl_col" DROP COLUMN "align_right";
  ALTER TABLE "shared_detail_templates_dtbl_tbl" DROP COLUMN "highlight_labels";
  ALTER TABLE "shared_detail_templates_dtbl_tbl" DROP COLUMN "compact";
  ALTER TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_col_v" DROP COLUMN "width";
  ALTER TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_col_v" DROP COLUMN "align_right";
  ALTER TABLE "___shared_detail_templates_v_dtbl_v_tbl_v" DROP COLUMN "highlight_labels";
  ALTER TABLE "___shared_detail_templates_v_dtbl_v_tbl_v" DROP COLUMN "compact";`)
}
