import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_dtbl_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum___pages_v_dtbl_v_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum_shared_pages_dtbl_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum___shared_pages_v_dtbl_v_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum_detail_templates_dtbl_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum___detail_templates_v_dtbl_v_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum_shared_detail_templates_dtbl_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum___shared_detail_templates_v_dtbl_v_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TABLE "pages_dtbl_tbl_col" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_dtbl_tbl_col_locales" (
  	"header" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_dtbl_tbl_row_cell" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "pages_dtbl_tbl_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_dtbl_tbl_row_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_dtbl_tbl_footer_fcell" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "pages_dtbl_tbl" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_dtbl_tbl_locales" (
  	"title" varchar,
  	"footer_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_dtbl" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading_align" "enum_pages_dtbl_heading_align" DEFAULT 'left',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_dtbl_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "____pages_v_dtbl_v_tbl_v_col_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____pages_v_dtbl_v_tbl_v_col_v_locales" (
  	"header" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_____pages_v_dtbl_v_tbl_v_row_v_cell_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____pages_v_dtbl_v_tbl_v_row_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____pages_v_dtbl_v_tbl_v_row_v_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "____pages_v_dtbl_v_tbl_v_footer_fcell_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___pages_v_dtbl_v_tbl_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___pages_v_dtbl_v_tbl_v_locales" (
  	"title" varchar,
  	"footer_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "__pages_v_dtbl_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading_align" "enum___pages_v_dtbl_v_heading_align" DEFAULT 'left',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__pages_v_dtbl_v_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "shared_pages_dtbl_tbl_col" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "shared_pages_dtbl_tbl_col_locales" (
  	"header" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shared_pages_dtbl_tbl_row_cell" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "shared_pages_dtbl_tbl_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "shared_pages_dtbl_tbl_row_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shared_pages_dtbl_tbl_footer_fcell" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "shared_pages_dtbl_tbl" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "shared_pages_dtbl_tbl_locales" (
  	"title" varchar,
  	"footer_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shared_pages_dtbl" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading_align" "enum_shared_pages_dtbl_heading_align" DEFAULT 'left',
  	"block_name" varchar
  );
  
  CREATE TABLE "shared_pages_dtbl_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "____shared_pages_v_dtbl_v_tbl_v_col_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____shared_pages_v_dtbl_v_tbl_v_col_v_locales" (
  	"header" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_____shared_pages_v_dtbl_v_tbl_v_row_v_cell_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____shared_pages_v_dtbl_v_tbl_v_row_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____shared_pages_v_dtbl_v_tbl_v_row_v_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "____shared_pages_v_dtbl_v_tbl_v_footer_fcell_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___shared_pages_v_dtbl_v_tbl_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___shared_pages_v_dtbl_v_tbl_v_locales" (
  	"title" varchar,
  	"footer_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "__shared_pages_v_dtbl_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading_align" "enum___shared_pages_v_dtbl_v_heading_align" DEFAULT 'left',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__shared_pages_v_dtbl_v_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "detail_templates_dtbl_tbl_col" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "detail_templates_dtbl_tbl_col_locales" (
  	"header" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "detail_templates_dtbl_tbl_row_cell" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "detail_templates_dtbl_tbl_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "detail_templates_dtbl_tbl_row_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "detail_templates_dtbl_tbl_footer_fcell" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "detail_templates_dtbl_tbl" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "detail_templates_dtbl_tbl_locales" (
  	"title" varchar,
  	"footer_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "detail_templates_dtbl" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading_align" "enum_detail_templates_dtbl_heading_align" DEFAULT 'left',
  	"block_name" varchar
  );
  
  CREATE TABLE "detail_templates_dtbl_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "____detail_templates_v_dtbl_v_tbl_v_col_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____detail_templates_v_dtbl_v_tbl_v_col_v_locales" (
  	"header" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_____detail_templates_v_dtbl_v_tbl_v_row_v_cell_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____detail_templates_v_dtbl_v_tbl_v_row_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____detail_templates_v_dtbl_v_tbl_v_row_v_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "____detail_templates_v_dtbl_v_tbl_v_footer_fcell_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___detail_templates_v_dtbl_v_tbl_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___detail_templates_v_dtbl_v_tbl_v_locales" (
  	"title" varchar,
  	"footer_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "__detail_templates_v_dtbl_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading_align" "enum___detail_templates_v_dtbl_v_heading_align" DEFAULT 'left',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__detail_templates_v_dtbl_v_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "shared_detail_templates_dtbl_tbl_col" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "shared_detail_templates_dtbl_tbl_col_locales" (
  	"header" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shared_detail_templates_dtbl_tbl_row_cell" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "shared_detail_templates_dtbl_tbl_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "shared_detail_templates_dtbl_tbl_row_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shared_detail_templates_dtbl_tbl_footer_fcell" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "shared_detail_templates_dtbl_tbl" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "shared_detail_templates_dtbl_tbl_locales" (
  	"title" varchar,
  	"footer_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "shared_detail_templates_dtbl" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading_align" "enum_shared_detail_templates_dtbl_heading_align" DEFAULT 'left',
  	"block_name" varchar
  );
  
  CREATE TABLE "shared_detail_templates_dtbl_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_col_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_col_v_locales" (
  	"header" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_____shared_detail_templates_v_dtbl_v_tbl_v_row_v_cell_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_row_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_row_v_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_footer_fcell_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___shared_detail_templates_v_dtbl_v_tbl_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___shared_detail_templates_v_dtbl_v_tbl_v_locales" (
  	"title" varchar,
  	"footer_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "__shared_detail_templates_v_dtbl_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading_align" "enum___shared_detail_templates_v_dtbl_v_heading_align" DEFAULT 'left',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__shared_detail_templates_v_dtbl_v_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pages_dtbl_tbl_col" ADD CONSTRAINT "pages_dtbl_tbl_col_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_dtbl_tbl_col_locales" ADD CONSTRAINT "pages_dtbl_tbl_col_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_dtbl_tbl_col"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_dtbl_tbl_row_cell" ADD CONSTRAINT "pages_dtbl_tbl_row_cell_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_dtbl_tbl_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_dtbl_tbl_row" ADD CONSTRAINT "pages_dtbl_tbl_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_dtbl_tbl_row_locales" ADD CONSTRAINT "pages_dtbl_tbl_row_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_dtbl_tbl_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_dtbl_tbl_footer_fcell" ADD CONSTRAINT "pages_dtbl_tbl_footer_fcell_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_dtbl_tbl" ADD CONSTRAINT "pages_dtbl_tbl_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_dtbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_dtbl_tbl_locales" ADD CONSTRAINT "pages_dtbl_tbl_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_dtbl" ADD CONSTRAINT "pages_dtbl_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_dtbl_locales" ADD CONSTRAINT "pages_dtbl_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_dtbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____pages_v_dtbl_v_tbl_v_col_v" ADD CONSTRAINT "____pages_v_dtbl_v_tbl_v_col_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___pages_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____pages_v_dtbl_v_tbl_v_col_v_locales" ADD CONSTRAINT "____pages_v_dtbl_v_tbl_v_col_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____pages_v_dtbl_v_tbl_v_col_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_____pages_v_dtbl_v_tbl_v_row_v_cell_v" ADD CONSTRAINT "_____pages_v_dtbl_v_tbl_v_row_v_cell_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____pages_v_dtbl_v_tbl_v_row_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____pages_v_dtbl_v_tbl_v_row_v" ADD CONSTRAINT "____pages_v_dtbl_v_tbl_v_row_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___pages_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____pages_v_dtbl_v_tbl_v_row_v_locales" ADD CONSTRAINT "____pages_v_dtbl_v_tbl_v_row_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____pages_v_dtbl_v_tbl_v_row_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____pages_v_dtbl_v_tbl_v_footer_fcell_v" ADD CONSTRAINT "____pages_v_dtbl_v_tbl_v_footer_fcell_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___pages_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___pages_v_dtbl_v_tbl_v" ADD CONSTRAINT "___pages_v_dtbl_v_tbl_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__pages_v_dtbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___pages_v_dtbl_v_tbl_v_locales" ADD CONSTRAINT "___pages_v_dtbl_v_tbl_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___pages_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__pages_v_dtbl_v" ADD CONSTRAINT "__pages_v_dtbl_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__pages_v_dtbl_v_locales" ADD CONSTRAINT "__pages_v_dtbl_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__pages_v_dtbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_dtbl_tbl_col" ADD CONSTRAINT "shared_pages_dtbl_tbl_col_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_dtbl_tbl_col_locales" ADD CONSTRAINT "shared_pages_dtbl_tbl_col_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_dtbl_tbl_col"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_dtbl_tbl_row_cell" ADD CONSTRAINT "shared_pages_dtbl_tbl_row_cell_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_dtbl_tbl_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_dtbl_tbl_row" ADD CONSTRAINT "shared_pages_dtbl_tbl_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_dtbl_tbl_row_locales" ADD CONSTRAINT "shared_pages_dtbl_tbl_row_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_dtbl_tbl_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_dtbl_tbl_footer_fcell" ADD CONSTRAINT "shared_pages_dtbl_tbl_footer_fcell_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_dtbl_tbl" ADD CONSTRAINT "shared_pages_dtbl_tbl_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_dtbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_dtbl_tbl_locales" ADD CONSTRAINT "shared_pages_dtbl_tbl_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_dtbl" ADD CONSTRAINT "shared_pages_dtbl_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_dtbl_locales" ADD CONSTRAINT "shared_pages_dtbl_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_dtbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____shared_pages_v_dtbl_v_tbl_v_col_v" ADD CONSTRAINT "____shared_pages_v_dtbl_v_tbl_v_col_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___shared_pages_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____shared_pages_v_dtbl_v_tbl_v_col_v_locales" ADD CONSTRAINT "____shared_pages_v_dtbl_v_tbl_v_col_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____shared_pages_v_dtbl_v_tbl_v_col_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_____shared_pages_v_dtbl_v_tbl_v_row_v_cell_v" ADD CONSTRAINT "_____shared_pages_v_dtbl_v_tbl_v_row_v_cell_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____shared_pages_v_dtbl_v_tbl_v_row_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____shared_pages_v_dtbl_v_tbl_v_row_v" ADD CONSTRAINT "____shared_pages_v_dtbl_v_tbl_v_row_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___shared_pages_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____shared_pages_v_dtbl_v_tbl_v_row_v_locales" ADD CONSTRAINT "____shared_pages_v_dtbl_v_tbl_v_row_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____shared_pages_v_dtbl_v_tbl_v_row_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____shared_pages_v_dtbl_v_tbl_v_footer_fcell_v" ADD CONSTRAINT "____shared_pages_v_dtbl_v_tbl_v_footer_fcell_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___shared_pages_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___shared_pages_v_dtbl_v_tbl_v" ADD CONSTRAINT "___shared_pages_v_dtbl_v_tbl_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__shared_pages_v_dtbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___shared_pages_v_dtbl_v_tbl_v_locales" ADD CONSTRAINT "___shared_pages_v_dtbl_v_tbl_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___shared_pages_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__shared_pages_v_dtbl_v" ADD CONSTRAINT "__shared_pages_v_dtbl_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_shared_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__shared_pages_v_dtbl_v_locales" ADD CONSTRAINT "__shared_pages_v_dtbl_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__shared_pages_v_dtbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_dtbl_tbl_col" ADD CONSTRAINT "detail_templates_dtbl_tbl_col_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_dtbl_tbl_col_locales" ADD CONSTRAINT "detail_templates_dtbl_tbl_col_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_dtbl_tbl_col"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_dtbl_tbl_row_cell" ADD CONSTRAINT "detail_templates_dtbl_tbl_row_cell_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_dtbl_tbl_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_dtbl_tbl_row" ADD CONSTRAINT "detail_templates_dtbl_tbl_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_dtbl_tbl_row_locales" ADD CONSTRAINT "detail_templates_dtbl_tbl_row_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_dtbl_tbl_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_dtbl_tbl_footer_fcell" ADD CONSTRAINT "detail_templates_dtbl_tbl_footer_fcell_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_dtbl_tbl" ADD CONSTRAINT "detail_templates_dtbl_tbl_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_dtbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_dtbl_tbl_locales" ADD CONSTRAINT "detail_templates_dtbl_tbl_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_dtbl" ADD CONSTRAINT "detail_templates_dtbl_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_dtbl_locales" ADD CONSTRAINT "detail_templates_dtbl_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_dtbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____detail_templates_v_dtbl_v_tbl_v_col_v" ADD CONSTRAINT "____detail_templates_v_dtbl_v_tbl_v_col_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___detail_templates_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____detail_templates_v_dtbl_v_tbl_v_col_v_locales" ADD CONSTRAINT "____detail_templates_v_dtbl_v_tbl_v_col_v_locales_parent__fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____detail_templates_v_dtbl_v_tbl_v_col_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_____detail_templates_v_dtbl_v_tbl_v_row_v_cell_v" ADD CONSTRAINT "_____detail_templates_v_dtbl_v_tbl_v_row_v_cell_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____detail_templates_v_dtbl_v_tbl_v_row_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____detail_templates_v_dtbl_v_tbl_v_row_v" ADD CONSTRAINT "____detail_templates_v_dtbl_v_tbl_v_row_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___detail_templates_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____detail_templates_v_dtbl_v_tbl_v_row_v_locales" ADD CONSTRAINT "____detail_templates_v_dtbl_v_tbl_v_row_v_locales_parent__fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____detail_templates_v_dtbl_v_tbl_v_row_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____detail_templates_v_dtbl_v_tbl_v_footer_fcell_v" ADD CONSTRAINT "____detail_templates_v_dtbl_v_tbl_v_footer_fcell_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___detail_templates_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___detail_templates_v_dtbl_v_tbl_v" ADD CONSTRAINT "___detail_templates_v_dtbl_v_tbl_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__detail_templates_v_dtbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___detail_templates_v_dtbl_v_tbl_v_locales" ADD CONSTRAINT "___detail_templates_v_dtbl_v_tbl_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___detail_templates_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__detail_templates_v_dtbl_v" ADD CONSTRAINT "__detail_templates_v_dtbl_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_detail_templates_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__detail_templates_v_dtbl_v_locales" ADD CONSTRAINT "__detail_templates_v_dtbl_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__detail_templates_v_dtbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_dtbl_tbl_col" ADD CONSTRAINT "shared_detail_templates_dtbl_tbl_col_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_dtbl_tbl_col_locales" ADD CONSTRAINT "shared_detail_templates_dtbl_tbl_col_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_dtbl_tbl_col"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_dtbl_tbl_row_cell" ADD CONSTRAINT "shared_detail_templates_dtbl_tbl_row_cell_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_dtbl_tbl_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_dtbl_tbl_row" ADD CONSTRAINT "shared_detail_templates_dtbl_tbl_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_dtbl_tbl_row_locales" ADD CONSTRAINT "shared_detail_templates_dtbl_tbl_row_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_dtbl_tbl_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_dtbl_tbl_footer_fcell" ADD CONSTRAINT "shared_detail_templates_dtbl_tbl_footer_fcell_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_dtbl_tbl" ADD CONSTRAINT "shared_detail_templates_dtbl_tbl_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_dtbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_dtbl_tbl_locales" ADD CONSTRAINT "shared_detail_templates_dtbl_tbl_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_dtbl_tbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_dtbl" ADD CONSTRAINT "shared_detail_templates_dtbl_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_dtbl_locales" ADD CONSTRAINT "shared_detail_templates_dtbl_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_dtbl"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_col_v" ADD CONSTRAINT "____shared_detail_templates_v_dtbl_v_tbl_v_col_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___shared_detail_templates_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_col_v_locales" ADD CONSTRAINT "____shared_detail_templates_v_dtbl_v_tbl_v_col_v_locales__fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____shared_detail_templates_v_dtbl_v_tbl_v_col_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_____shared_detail_templates_v_dtbl_v_tbl_v_row_v_cell_v" ADD CONSTRAINT "_____shared_detail_templates_v_dtbl_v_tbl_v_row_v_cell_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____shared_detail_templates_v_dtbl_v_tbl_v_row_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_row_v" ADD CONSTRAINT "____shared_detail_templates_v_dtbl_v_tbl_v_row_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___shared_detail_templates_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_row_v_locales" ADD CONSTRAINT "____shared_detail_templates_v_dtbl_v_tbl_v_row_v_locales__fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."____shared_detail_templates_v_dtbl_v_tbl_v_row_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_footer_fcell_v" ADD CONSTRAINT "____shared_detail_templates_v_dtbl_v_tbl_v_footer_fcell_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___shared_detail_templates_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___shared_detail_templates_v_dtbl_v_tbl_v" ADD CONSTRAINT "___shared_detail_templates_v_dtbl_v_tbl_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__shared_detail_templates_v_dtbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___shared_detail_templates_v_dtbl_v_tbl_v_locales" ADD CONSTRAINT "___shared_detail_templates_v_dtbl_v_tbl_v_locales_parent__fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___shared_detail_templates_v_dtbl_v_tbl_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__shared_detail_templates_v_dtbl_v" ADD CONSTRAINT "__shared_detail_templates_v_dtbl_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_shared_detail_templates_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__shared_detail_templates_v_dtbl_v_locales" ADD CONSTRAINT "__shared_detail_templates_v_dtbl_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__shared_detail_templates_v_dtbl_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_dtbl_tbl_col_order_idx" ON "pages_dtbl_tbl_col" USING btree ("_order");
  CREATE INDEX "pages_dtbl_tbl_col_parent_id_idx" ON "pages_dtbl_tbl_col" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_dtbl_tbl_col_locales_locale_parent_id_unique" ON "pages_dtbl_tbl_col_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_dtbl_tbl_row_cell_order_idx" ON "pages_dtbl_tbl_row_cell" USING btree ("_order");
  CREATE INDEX "pages_dtbl_tbl_row_cell_parent_id_idx" ON "pages_dtbl_tbl_row_cell" USING btree ("_parent_id");
  CREATE INDEX "pages_dtbl_tbl_row_order_idx" ON "pages_dtbl_tbl_row" USING btree ("_order");
  CREATE INDEX "pages_dtbl_tbl_row_parent_id_idx" ON "pages_dtbl_tbl_row" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_dtbl_tbl_row_locales_locale_parent_id_unique" ON "pages_dtbl_tbl_row_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_dtbl_tbl_footer_fcell_order_idx" ON "pages_dtbl_tbl_footer_fcell" USING btree ("_order");
  CREATE INDEX "pages_dtbl_tbl_footer_fcell_parent_id_idx" ON "pages_dtbl_tbl_footer_fcell" USING btree ("_parent_id");
  CREATE INDEX "pages_dtbl_tbl_order_idx" ON "pages_dtbl_tbl" USING btree ("_order");
  CREATE INDEX "pages_dtbl_tbl_parent_id_idx" ON "pages_dtbl_tbl" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_dtbl_tbl_locales_locale_parent_id_unique" ON "pages_dtbl_tbl_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_dtbl_order_idx" ON "pages_dtbl" USING btree ("_order");
  CREATE INDEX "pages_dtbl_parent_id_idx" ON "pages_dtbl" USING btree ("_parent_id");
  CREATE INDEX "pages_dtbl_path_idx" ON "pages_dtbl" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_dtbl_locales_locale_parent_id_unique" ON "pages_dtbl_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "____pages_v_dtbl_v_tbl_v_col_v_order_idx" ON "____pages_v_dtbl_v_tbl_v_col_v" USING btree ("_order");
  CREATE INDEX "____pages_v_dtbl_v_tbl_v_col_v_parent_id_idx" ON "____pages_v_dtbl_v_tbl_v_col_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "____pages_v_dtbl_v_tbl_v_col_v_locales_locale_parent_id_uniq" ON "____pages_v_dtbl_v_tbl_v_col_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_____pages_v_dtbl_v_tbl_v_row_v_cell_v_order_idx" ON "_____pages_v_dtbl_v_tbl_v_row_v_cell_v" USING btree ("_order");
  CREATE INDEX "_____pages_v_dtbl_v_tbl_v_row_v_cell_v_parent_id_idx" ON "_____pages_v_dtbl_v_tbl_v_row_v_cell_v" USING btree ("_parent_id");
  CREATE INDEX "____pages_v_dtbl_v_tbl_v_row_v_order_idx" ON "____pages_v_dtbl_v_tbl_v_row_v" USING btree ("_order");
  CREATE INDEX "____pages_v_dtbl_v_tbl_v_row_v_parent_id_idx" ON "____pages_v_dtbl_v_tbl_v_row_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "____pages_v_dtbl_v_tbl_v_row_v_locales_locale_parent_id_uniq" ON "____pages_v_dtbl_v_tbl_v_row_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "____pages_v_dtbl_v_tbl_v_footer_fcell_v_order_idx" ON "____pages_v_dtbl_v_tbl_v_footer_fcell_v" USING btree ("_order");
  CREATE INDEX "____pages_v_dtbl_v_tbl_v_footer_fcell_v_parent_id_idx" ON "____pages_v_dtbl_v_tbl_v_footer_fcell_v" USING btree ("_parent_id");
  CREATE INDEX "___pages_v_dtbl_v_tbl_v_order_idx" ON "___pages_v_dtbl_v_tbl_v" USING btree ("_order");
  CREATE INDEX "___pages_v_dtbl_v_tbl_v_parent_id_idx" ON "___pages_v_dtbl_v_tbl_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "___pages_v_dtbl_v_tbl_v_locales_locale_parent_id_unique" ON "___pages_v_dtbl_v_tbl_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "__pages_v_dtbl_v_order_idx" ON "__pages_v_dtbl_v" USING btree ("_order");
  CREATE INDEX "__pages_v_dtbl_v_parent_id_idx" ON "__pages_v_dtbl_v" USING btree ("_parent_id");
  CREATE INDEX "__pages_v_dtbl_v_path_idx" ON "__pages_v_dtbl_v" USING btree ("_path");
  CREATE UNIQUE INDEX "__pages_v_dtbl_v_locales_locale_parent_id_unique" ON "__pages_v_dtbl_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_pages_dtbl_tbl_col_order_idx" ON "shared_pages_dtbl_tbl_col" USING btree ("_order");
  CREATE INDEX "shared_pages_dtbl_tbl_col_parent_id_idx" ON "shared_pages_dtbl_tbl_col" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shared_pages_dtbl_tbl_col_locales_locale_parent_id_unique" ON "shared_pages_dtbl_tbl_col_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_pages_dtbl_tbl_row_cell_order_idx" ON "shared_pages_dtbl_tbl_row_cell" USING btree ("_order");
  CREATE INDEX "shared_pages_dtbl_tbl_row_cell_parent_id_idx" ON "shared_pages_dtbl_tbl_row_cell" USING btree ("_parent_id");
  CREATE INDEX "shared_pages_dtbl_tbl_row_order_idx" ON "shared_pages_dtbl_tbl_row" USING btree ("_order");
  CREATE INDEX "shared_pages_dtbl_tbl_row_parent_id_idx" ON "shared_pages_dtbl_tbl_row" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shared_pages_dtbl_tbl_row_locales_locale_parent_id_unique" ON "shared_pages_dtbl_tbl_row_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_pages_dtbl_tbl_footer_fcell_order_idx" ON "shared_pages_dtbl_tbl_footer_fcell" USING btree ("_order");
  CREATE INDEX "shared_pages_dtbl_tbl_footer_fcell_parent_id_idx" ON "shared_pages_dtbl_tbl_footer_fcell" USING btree ("_parent_id");
  CREATE INDEX "shared_pages_dtbl_tbl_order_idx" ON "shared_pages_dtbl_tbl" USING btree ("_order");
  CREATE INDEX "shared_pages_dtbl_tbl_parent_id_idx" ON "shared_pages_dtbl_tbl" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shared_pages_dtbl_tbl_locales_locale_parent_id_unique" ON "shared_pages_dtbl_tbl_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_pages_dtbl_order_idx" ON "shared_pages_dtbl" USING btree ("_order");
  CREATE INDEX "shared_pages_dtbl_parent_id_idx" ON "shared_pages_dtbl" USING btree ("_parent_id");
  CREATE INDEX "shared_pages_dtbl_path_idx" ON "shared_pages_dtbl" USING btree ("_path");
  CREATE UNIQUE INDEX "shared_pages_dtbl_locales_locale_parent_id_unique" ON "shared_pages_dtbl_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "____shared_pages_v_dtbl_v_tbl_v_col_v_order_idx" ON "____shared_pages_v_dtbl_v_tbl_v_col_v" USING btree ("_order");
  CREATE INDEX "____shared_pages_v_dtbl_v_tbl_v_col_v_parent_id_idx" ON "____shared_pages_v_dtbl_v_tbl_v_col_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "____shared_pages_v_dtbl_v_tbl_v_col_v_locales_locale_parent_" ON "____shared_pages_v_dtbl_v_tbl_v_col_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_____shared_pages_v_dtbl_v_tbl_v_row_v_cell_v_order_idx" ON "_____shared_pages_v_dtbl_v_tbl_v_row_v_cell_v" USING btree ("_order");
  CREATE INDEX "_____shared_pages_v_dtbl_v_tbl_v_row_v_cell_v_parent_id_idx" ON "_____shared_pages_v_dtbl_v_tbl_v_row_v_cell_v" USING btree ("_parent_id");
  CREATE INDEX "____shared_pages_v_dtbl_v_tbl_v_row_v_order_idx" ON "____shared_pages_v_dtbl_v_tbl_v_row_v" USING btree ("_order");
  CREATE INDEX "____shared_pages_v_dtbl_v_tbl_v_row_v_parent_id_idx" ON "____shared_pages_v_dtbl_v_tbl_v_row_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "____shared_pages_v_dtbl_v_tbl_v_row_v_locales_locale_parent_" ON "____shared_pages_v_dtbl_v_tbl_v_row_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "____shared_pages_v_dtbl_v_tbl_v_footer_fcell_v_order_idx" ON "____shared_pages_v_dtbl_v_tbl_v_footer_fcell_v" USING btree ("_order");
  CREATE INDEX "____shared_pages_v_dtbl_v_tbl_v_footer_fcell_v_parent_id_idx" ON "____shared_pages_v_dtbl_v_tbl_v_footer_fcell_v" USING btree ("_parent_id");
  CREATE INDEX "___shared_pages_v_dtbl_v_tbl_v_order_idx" ON "___shared_pages_v_dtbl_v_tbl_v" USING btree ("_order");
  CREATE INDEX "___shared_pages_v_dtbl_v_tbl_v_parent_id_idx" ON "___shared_pages_v_dtbl_v_tbl_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "___shared_pages_v_dtbl_v_tbl_v_locales_locale_parent_id_uniq" ON "___shared_pages_v_dtbl_v_tbl_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "__shared_pages_v_dtbl_v_order_idx" ON "__shared_pages_v_dtbl_v" USING btree ("_order");
  CREATE INDEX "__shared_pages_v_dtbl_v_parent_id_idx" ON "__shared_pages_v_dtbl_v" USING btree ("_parent_id");
  CREATE INDEX "__shared_pages_v_dtbl_v_path_idx" ON "__shared_pages_v_dtbl_v" USING btree ("_path");
  CREATE UNIQUE INDEX "__shared_pages_v_dtbl_v_locales_locale_parent_id_unique" ON "__shared_pages_v_dtbl_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "detail_templates_dtbl_tbl_col_order_idx" ON "detail_templates_dtbl_tbl_col" USING btree ("_order");
  CREATE INDEX "detail_templates_dtbl_tbl_col_parent_id_idx" ON "detail_templates_dtbl_tbl_col" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "detail_templates_dtbl_tbl_col_locales_locale_parent_id_uniqu" ON "detail_templates_dtbl_tbl_col_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "detail_templates_dtbl_tbl_row_cell_order_idx" ON "detail_templates_dtbl_tbl_row_cell" USING btree ("_order");
  CREATE INDEX "detail_templates_dtbl_tbl_row_cell_parent_id_idx" ON "detail_templates_dtbl_tbl_row_cell" USING btree ("_parent_id");
  CREATE INDEX "detail_templates_dtbl_tbl_row_order_idx" ON "detail_templates_dtbl_tbl_row" USING btree ("_order");
  CREATE INDEX "detail_templates_dtbl_tbl_row_parent_id_idx" ON "detail_templates_dtbl_tbl_row" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "detail_templates_dtbl_tbl_row_locales_locale_parent_id_uniqu" ON "detail_templates_dtbl_tbl_row_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "detail_templates_dtbl_tbl_footer_fcell_order_idx" ON "detail_templates_dtbl_tbl_footer_fcell" USING btree ("_order");
  CREATE INDEX "detail_templates_dtbl_tbl_footer_fcell_parent_id_idx" ON "detail_templates_dtbl_tbl_footer_fcell" USING btree ("_parent_id");
  CREATE INDEX "detail_templates_dtbl_tbl_order_idx" ON "detail_templates_dtbl_tbl" USING btree ("_order");
  CREATE INDEX "detail_templates_dtbl_tbl_parent_id_idx" ON "detail_templates_dtbl_tbl" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "detail_templates_dtbl_tbl_locales_locale_parent_id_unique" ON "detail_templates_dtbl_tbl_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "detail_templates_dtbl_order_idx" ON "detail_templates_dtbl" USING btree ("_order");
  CREATE INDEX "detail_templates_dtbl_parent_id_idx" ON "detail_templates_dtbl" USING btree ("_parent_id");
  CREATE INDEX "detail_templates_dtbl_path_idx" ON "detail_templates_dtbl" USING btree ("_path");
  CREATE UNIQUE INDEX "detail_templates_dtbl_locales_locale_parent_id_unique" ON "detail_templates_dtbl_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "____detail_templates_v_dtbl_v_tbl_v_col_v_order_idx" ON "____detail_templates_v_dtbl_v_tbl_v_col_v" USING btree ("_order");
  CREATE INDEX "____detail_templates_v_dtbl_v_tbl_v_col_v_parent_id_idx" ON "____detail_templates_v_dtbl_v_tbl_v_col_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "____detail_templates_v_dtbl_v_tbl_v_col_v_locales_locale_par" ON "____detail_templates_v_dtbl_v_tbl_v_col_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_____detail_templates_v_dtbl_v_tbl_v_row_v_cell_v_order_idx" ON "_____detail_templates_v_dtbl_v_tbl_v_row_v_cell_v" USING btree ("_order");
  CREATE INDEX "_____detail_templates_v_dtbl_v_tbl_v_row_v_cell_v_parent_id_idx" ON "_____detail_templates_v_dtbl_v_tbl_v_row_v_cell_v" USING btree ("_parent_id");
  CREATE INDEX "____detail_templates_v_dtbl_v_tbl_v_row_v_order_idx" ON "____detail_templates_v_dtbl_v_tbl_v_row_v" USING btree ("_order");
  CREATE INDEX "____detail_templates_v_dtbl_v_tbl_v_row_v_parent_id_idx" ON "____detail_templates_v_dtbl_v_tbl_v_row_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "____detail_templates_v_dtbl_v_tbl_v_row_v_locales_locale_par" ON "____detail_templates_v_dtbl_v_tbl_v_row_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "____detail_templates_v_dtbl_v_tbl_v_footer_fcell_v_order_idx" ON "____detail_templates_v_dtbl_v_tbl_v_footer_fcell_v" USING btree ("_order");
  CREATE INDEX "____detail_templates_v_dtbl_v_tbl_v_footer_fcell_v_parent_id_idx" ON "____detail_templates_v_dtbl_v_tbl_v_footer_fcell_v" USING btree ("_parent_id");
  CREATE INDEX "___detail_templates_v_dtbl_v_tbl_v_order_idx" ON "___detail_templates_v_dtbl_v_tbl_v" USING btree ("_order");
  CREATE INDEX "___detail_templates_v_dtbl_v_tbl_v_parent_id_idx" ON "___detail_templates_v_dtbl_v_tbl_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "___detail_templates_v_dtbl_v_tbl_v_locales_locale_parent_id_" ON "___detail_templates_v_dtbl_v_tbl_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "__detail_templates_v_dtbl_v_order_idx" ON "__detail_templates_v_dtbl_v" USING btree ("_order");
  CREATE INDEX "__detail_templates_v_dtbl_v_parent_id_idx" ON "__detail_templates_v_dtbl_v" USING btree ("_parent_id");
  CREATE INDEX "__detail_templates_v_dtbl_v_path_idx" ON "__detail_templates_v_dtbl_v" USING btree ("_path");
  CREATE UNIQUE INDEX "__detail_templates_v_dtbl_v_locales_locale_parent_id_unique" ON "__detail_templates_v_dtbl_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_detail_templates_dtbl_tbl_col_order_idx" ON "shared_detail_templates_dtbl_tbl_col" USING btree ("_order");
  CREATE INDEX "shared_detail_templates_dtbl_tbl_col_parent_id_idx" ON "shared_detail_templates_dtbl_tbl_col" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shared_detail_templates_dtbl_tbl_col_locales_locale_parent_i" ON "shared_detail_templates_dtbl_tbl_col_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_detail_templates_dtbl_tbl_row_cell_order_idx" ON "shared_detail_templates_dtbl_tbl_row_cell" USING btree ("_order");
  CREATE INDEX "shared_detail_templates_dtbl_tbl_row_cell_parent_id_idx" ON "shared_detail_templates_dtbl_tbl_row_cell" USING btree ("_parent_id");
  CREATE INDEX "shared_detail_templates_dtbl_tbl_row_order_idx" ON "shared_detail_templates_dtbl_tbl_row" USING btree ("_order");
  CREATE INDEX "shared_detail_templates_dtbl_tbl_row_parent_id_idx" ON "shared_detail_templates_dtbl_tbl_row" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shared_detail_templates_dtbl_tbl_row_locales_locale_parent_i" ON "shared_detail_templates_dtbl_tbl_row_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_detail_templates_dtbl_tbl_footer_fcell_order_idx" ON "shared_detail_templates_dtbl_tbl_footer_fcell" USING btree ("_order");
  CREATE INDEX "shared_detail_templates_dtbl_tbl_footer_fcell_parent_id_idx" ON "shared_detail_templates_dtbl_tbl_footer_fcell" USING btree ("_parent_id");
  CREATE INDEX "shared_detail_templates_dtbl_tbl_order_idx" ON "shared_detail_templates_dtbl_tbl" USING btree ("_order");
  CREATE INDEX "shared_detail_templates_dtbl_tbl_parent_id_idx" ON "shared_detail_templates_dtbl_tbl" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shared_detail_templates_dtbl_tbl_locales_locale_parent_id_un" ON "shared_detail_templates_dtbl_tbl_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_detail_templates_dtbl_order_idx" ON "shared_detail_templates_dtbl" USING btree ("_order");
  CREATE INDEX "shared_detail_templates_dtbl_parent_id_idx" ON "shared_detail_templates_dtbl" USING btree ("_parent_id");
  CREATE INDEX "shared_detail_templates_dtbl_path_idx" ON "shared_detail_templates_dtbl" USING btree ("_path");
  CREATE UNIQUE INDEX "shared_detail_templates_dtbl_locales_locale_parent_id_unique" ON "shared_detail_templates_dtbl_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "____shared_detail_templates_v_dtbl_v_tbl_v_col_v_order_idx" ON "____shared_detail_templates_v_dtbl_v_tbl_v_col_v" USING btree ("_order");
  CREATE INDEX "____shared_detail_templates_v_dtbl_v_tbl_v_col_v_parent_id_idx" ON "____shared_detail_templates_v_dtbl_v_tbl_v_col_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "____shared_detail_templates_v_dtbl_v_tbl_v_col_v_locales_loc" ON "____shared_detail_templates_v_dtbl_v_tbl_v_col_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_____shared_detail_templates_v_dtbl_v_tbl_v_row_v_cell_v_order_idx" ON "_____shared_detail_templates_v_dtbl_v_tbl_v_row_v_cell_v" USING btree ("_order");
  CREATE INDEX "_____shared_detail_templates_v_dtbl_v_tbl_v_row_v_cell_v_parent_id_idx" ON "_____shared_detail_templates_v_dtbl_v_tbl_v_row_v_cell_v" USING btree ("_parent_id");
  CREATE INDEX "____shared_detail_templates_v_dtbl_v_tbl_v_row_v_order_idx" ON "____shared_detail_templates_v_dtbl_v_tbl_v_row_v" USING btree ("_order");
  CREATE INDEX "____shared_detail_templates_v_dtbl_v_tbl_v_row_v_parent_id_idx" ON "____shared_detail_templates_v_dtbl_v_tbl_v_row_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "____shared_detail_templates_v_dtbl_v_tbl_v_row_v_locales_loc" ON "____shared_detail_templates_v_dtbl_v_tbl_v_row_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "____shared_detail_templates_v_dtbl_v_tbl_v_footer_fcell_v_order_idx" ON "____shared_detail_templates_v_dtbl_v_tbl_v_footer_fcell_v" USING btree ("_order");
  CREATE INDEX "____shared_detail_templates_v_dtbl_v_tbl_v_footer_fcell_v_parent_id_idx" ON "____shared_detail_templates_v_dtbl_v_tbl_v_footer_fcell_v" USING btree ("_parent_id");
  CREATE INDEX "___shared_detail_templates_v_dtbl_v_tbl_v_order_idx" ON "___shared_detail_templates_v_dtbl_v_tbl_v" USING btree ("_order");
  CREATE INDEX "___shared_detail_templates_v_dtbl_v_tbl_v_parent_id_idx" ON "___shared_detail_templates_v_dtbl_v_tbl_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "___shared_detail_templates_v_dtbl_v_tbl_v_locales_locale_par" ON "___shared_detail_templates_v_dtbl_v_tbl_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "__shared_detail_templates_v_dtbl_v_order_idx" ON "__shared_detail_templates_v_dtbl_v" USING btree ("_order");
  CREATE INDEX "__shared_detail_templates_v_dtbl_v_parent_id_idx" ON "__shared_detail_templates_v_dtbl_v" USING btree ("_parent_id");
  CREATE INDEX "__shared_detail_templates_v_dtbl_v_path_idx" ON "__shared_detail_templates_v_dtbl_v" USING btree ("_path");
  CREATE UNIQUE INDEX "__shared_detail_templates_v_dtbl_v_locales_locale_parent_id_" ON "__shared_detail_templates_v_dtbl_v_locales" USING btree ("_locale","_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_dtbl_tbl_col" CASCADE;
  DROP TABLE "pages_dtbl_tbl_col_locales" CASCADE;
  DROP TABLE "pages_dtbl_tbl_row_cell" CASCADE;
  DROP TABLE "pages_dtbl_tbl_row" CASCADE;
  DROP TABLE "pages_dtbl_tbl_row_locales" CASCADE;
  DROP TABLE "pages_dtbl_tbl_footer_fcell" CASCADE;
  DROP TABLE "pages_dtbl_tbl" CASCADE;
  DROP TABLE "pages_dtbl_tbl_locales" CASCADE;
  DROP TABLE "pages_dtbl" CASCADE;
  DROP TABLE "pages_dtbl_locales" CASCADE;
  DROP TABLE "____pages_v_dtbl_v_tbl_v_col_v" CASCADE;
  DROP TABLE "____pages_v_dtbl_v_tbl_v_col_v_locales" CASCADE;
  DROP TABLE "_____pages_v_dtbl_v_tbl_v_row_v_cell_v" CASCADE;
  DROP TABLE "____pages_v_dtbl_v_tbl_v_row_v" CASCADE;
  DROP TABLE "____pages_v_dtbl_v_tbl_v_row_v_locales" CASCADE;
  DROP TABLE "____pages_v_dtbl_v_tbl_v_footer_fcell_v" CASCADE;
  DROP TABLE "___pages_v_dtbl_v_tbl_v" CASCADE;
  DROP TABLE "___pages_v_dtbl_v_tbl_v_locales" CASCADE;
  DROP TABLE "__pages_v_dtbl_v" CASCADE;
  DROP TABLE "__pages_v_dtbl_v_locales" CASCADE;
  DROP TABLE "shared_pages_dtbl_tbl_col" CASCADE;
  DROP TABLE "shared_pages_dtbl_tbl_col_locales" CASCADE;
  DROP TABLE "shared_pages_dtbl_tbl_row_cell" CASCADE;
  DROP TABLE "shared_pages_dtbl_tbl_row" CASCADE;
  DROP TABLE "shared_pages_dtbl_tbl_row_locales" CASCADE;
  DROP TABLE "shared_pages_dtbl_tbl_footer_fcell" CASCADE;
  DROP TABLE "shared_pages_dtbl_tbl" CASCADE;
  DROP TABLE "shared_pages_dtbl_tbl_locales" CASCADE;
  DROP TABLE "shared_pages_dtbl" CASCADE;
  DROP TABLE "shared_pages_dtbl_locales" CASCADE;
  DROP TABLE "____shared_pages_v_dtbl_v_tbl_v_col_v" CASCADE;
  DROP TABLE "____shared_pages_v_dtbl_v_tbl_v_col_v_locales" CASCADE;
  DROP TABLE "_____shared_pages_v_dtbl_v_tbl_v_row_v_cell_v" CASCADE;
  DROP TABLE "____shared_pages_v_dtbl_v_tbl_v_row_v" CASCADE;
  DROP TABLE "____shared_pages_v_dtbl_v_tbl_v_row_v_locales" CASCADE;
  DROP TABLE "____shared_pages_v_dtbl_v_tbl_v_footer_fcell_v" CASCADE;
  DROP TABLE "___shared_pages_v_dtbl_v_tbl_v" CASCADE;
  DROP TABLE "___shared_pages_v_dtbl_v_tbl_v_locales" CASCADE;
  DROP TABLE "__shared_pages_v_dtbl_v" CASCADE;
  DROP TABLE "__shared_pages_v_dtbl_v_locales" CASCADE;
  DROP TABLE "detail_templates_dtbl_tbl_col" CASCADE;
  DROP TABLE "detail_templates_dtbl_tbl_col_locales" CASCADE;
  DROP TABLE "detail_templates_dtbl_tbl_row_cell" CASCADE;
  DROP TABLE "detail_templates_dtbl_tbl_row" CASCADE;
  DROP TABLE "detail_templates_dtbl_tbl_row_locales" CASCADE;
  DROP TABLE "detail_templates_dtbl_tbl_footer_fcell" CASCADE;
  DROP TABLE "detail_templates_dtbl_tbl" CASCADE;
  DROP TABLE "detail_templates_dtbl_tbl_locales" CASCADE;
  DROP TABLE "detail_templates_dtbl" CASCADE;
  DROP TABLE "detail_templates_dtbl_locales" CASCADE;
  DROP TABLE "____detail_templates_v_dtbl_v_tbl_v_col_v" CASCADE;
  DROP TABLE "____detail_templates_v_dtbl_v_tbl_v_col_v_locales" CASCADE;
  DROP TABLE "_____detail_templates_v_dtbl_v_tbl_v_row_v_cell_v" CASCADE;
  DROP TABLE "____detail_templates_v_dtbl_v_tbl_v_row_v" CASCADE;
  DROP TABLE "____detail_templates_v_dtbl_v_tbl_v_row_v_locales" CASCADE;
  DROP TABLE "____detail_templates_v_dtbl_v_tbl_v_footer_fcell_v" CASCADE;
  DROP TABLE "___detail_templates_v_dtbl_v_tbl_v" CASCADE;
  DROP TABLE "___detail_templates_v_dtbl_v_tbl_v_locales" CASCADE;
  DROP TABLE "__detail_templates_v_dtbl_v" CASCADE;
  DROP TABLE "__detail_templates_v_dtbl_v_locales" CASCADE;
  DROP TABLE "shared_detail_templates_dtbl_tbl_col" CASCADE;
  DROP TABLE "shared_detail_templates_dtbl_tbl_col_locales" CASCADE;
  DROP TABLE "shared_detail_templates_dtbl_tbl_row_cell" CASCADE;
  DROP TABLE "shared_detail_templates_dtbl_tbl_row" CASCADE;
  DROP TABLE "shared_detail_templates_dtbl_tbl_row_locales" CASCADE;
  DROP TABLE "shared_detail_templates_dtbl_tbl_footer_fcell" CASCADE;
  DROP TABLE "shared_detail_templates_dtbl_tbl" CASCADE;
  DROP TABLE "shared_detail_templates_dtbl_tbl_locales" CASCADE;
  DROP TABLE "shared_detail_templates_dtbl" CASCADE;
  DROP TABLE "shared_detail_templates_dtbl_locales" CASCADE;
  DROP TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_col_v" CASCADE;
  DROP TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_col_v_locales" CASCADE;
  DROP TABLE "_____shared_detail_templates_v_dtbl_v_tbl_v_row_v_cell_v" CASCADE;
  DROP TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_row_v" CASCADE;
  DROP TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_row_v_locales" CASCADE;
  DROP TABLE "____shared_detail_templates_v_dtbl_v_tbl_v_footer_fcell_v" CASCADE;
  DROP TABLE "___shared_detail_templates_v_dtbl_v_tbl_v" CASCADE;
  DROP TABLE "___shared_detail_templates_v_dtbl_v_tbl_v_locales" CASCADE;
  DROP TABLE "__shared_detail_templates_v_dtbl_v" CASCADE;
  DROP TABLE "__shared_detail_templates_v_dtbl_v_locales" CASCADE;
  DROP TYPE "public"."enum_pages_dtbl_heading_align";
  DROP TYPE "public"."enum___pages_v_dtbl_v_heading_align";
  DROP TYPE "public"."enum_shared_pages_dtbl_heading_align";
  DROP TYPE "public"."enum___shared_pages_v_dtbl_v_heading_align";
  DROP TYPE "public"."enum_detail_templates_dtbl_heading_align";
  DROP TYPE "public"."enum___detail_templates_v_dtbl_v_heading_align";
  DROP TYPE "public"."enum_shared_detail_templates_dtbl_heading_align";
  DROP TYPE "public"."enum___shared_detail_templates_v_dtbl_v_heading_align";`)
}
