import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_irc_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum___pages_v_irc_v_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum_shared_pages_irc_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum___shared_pages_v_irc_v_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum_detail_templates_irc_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum___detail_templates_v_irc_v_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum_shared_detail_templates_irc_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TYPE "public"."enum___shared_detail_templates_v_irc_v_heading_align" AS ENUM('center', 'left', 'split');
  CREATE TABLE "pages_irc" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading_align" "enum_pages_irc_heading_align" DEFAULT 'left',
  	"company" varchar,
  	"address" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_irc_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "__pages_v_irc_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading_align" "enum___pages_v_irc_v_heading_align" DEFAULT 'left',
  	"company" varchar,
  	"address" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__pages_v_irc_v_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "shared_pages_irc" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading_align" "enum_shared_pages_irc_heading_align" DEFAULT 'left',
  	"company" varchar,
  	"address" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "shared_pages_irc_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "__shared_pages_v_irc_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading_align" "enum___shared_pages_v_irc_v_heading_align" DEFAULT 'left',
  	"company" varchar,
  	"address" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__shared_pages_v_irc_v_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "detail_templates_irc" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading_align" "enum_detail_templates_irc_heading_align" DEFAULT 'left',
  	"company" varchar,
  	"address" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "detail_templates_irc_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "__detail_templates_v_irc_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading_align" "enum___detail_templates_v_irc_v_heading_align" DEFAULT 'left',
  	"company" varchar,
  	"address" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__detail_templates_v_irc_v_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "shared_detail_templates_irc" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading_align" "enum_shared_detail_templates_irc_heading_align" DEFAULT 'left',
  	"company" varchar,
  	"address" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "shared_detail_templates_irc_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "__shared_detail_templates_v_irc_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading_align" "enum___shared_detail_templates_v_irc_v_heading_align" DEFAULT 'left',
  	"company" varchar,
  	"address" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "__shared_detail_templates_v_irc_v_locales" (
  	"heading_eyebrow" varchar,
  	"heading_title" jsonb,
  	"heading_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pages_irc" ADD CONSTRAINT "pages_irc_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_irc_locales" ADD CONSTRAINT "pages_irc_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_irc"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__pages_v_irc_v" ADD CONSTRAINT "__pages_v_irc_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__pages_v_irc_v_locales" ADD CONSTRAINT "__pages_v_irc_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__pages_v_irc_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_irc" ADD CONSTRAINT "shared_pages_irc_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_irc_locales" ADD CONSTRAINT "shared_pages_irc_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_irc"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__shared_pages_v_irc_v" ADD CONSTRAINT "__shared_pages_v_irc_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_shared_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__shared_pages_v_irc_v_locales" ADD CONSTRAINT "__shared_pages_v_irc_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__shared_pages_v_irc_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_irc" ADD CONSTRAINT "detail_templates_irc_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_irc_locales" ADD CONSTRAINT "detail_templates_irc_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_irc"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__detail_templates_v_irc_v" ADD CONSTRAINT "__detail_templates_v_irc_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_detail_templates_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__detail_templates_v_irc_v_locales" ADD CONSTRAINT "__detail_templates_v_irc_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__detail_templates_v_irc_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_irc" ADD CONSTRAINT "shared_detail_templates_irc_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_irc_locales" ADD CONSTRAINT "shared_detail_templates_irc_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_irc"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__shared_detail_templates_v_irc_v" ADD CONSTRAINT "__shared_detail_templates_v_irc_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_shared_detail_templates_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "__shared_detail_templates_v_irc_v_locales" ADD CONSTRAINT "__shared_detail_templates_v_irc_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__shared_detail_templates_v_irc_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_irc_order_idx" ON "pages_irc" USING btree ("_order");
  CREATE INDEX "pages_irc_parent_id_idx" ON "pages_irc" USING btree ("_parent_id");
  CREATE INDEX "pages_irc_path_idx" ON "pages_irc" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_irc_locales_locale_parent_id_unique" ON "pages_irc_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "__pages_v_irc_v_order_idx" ON "__pages_v_irc_v" USING btree ("_order");
  CREATE INDEX "__pages_v_irc_v_parent_id_idx" ON "__pages_v_irc_v" USING btree ("_parent_id");
  CREATE INDEX "__pages_v_irc_v_path_idx" ON "__pages_v_irc_v" USING btree ("_path");
  CREATE UNIQUE INDEX "__pages_v_irc_v_locales_locale_parent_id_unique" ON "__pages_v_irc_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_pages_irc_order_idx" ON "shared_pages_irc" USING btree ("_order");
  CREATE INDEX "shared_pages_irc_parent_id_idx" ON "shared_pages_irc" USING btree ("_parent_id");
  CREATE INDEX "shared_pages_irc_path_idx" ON "shared_pages_irc" USING btree ("_path");
  CREATE UNIQUE INDEX "shared_pages_irc_locales_locale_parent_id_unique" ON "shared_pages_irc_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "__shared_pages_v_irc_v_order_idx" ON "__shared_pages_v_irc_v" USING btree ("_order");
  CREATE INDEX "__shared_pages_v_irc_v_parent_id_idx" ON "__shared_pages_v_irc_v" USING btree ("_parent_id");
  CREATE INDEX "__shared_pages_v_irc_v_path_idx" ON "__shared_pages_v_irc_v" USING btree ("_path");
  CREATE UNIQUE INDEX "__shared_pages_v_irc_v_locales_locale_parent_id_unique" ON "__shared_pages_v_irc_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "detail_templates_irc_order_idx" ON "detail_templates_irc" USING btree ("_order");
  CREATE INDEX "detail_templates_irc_parent_id_idx" ON "detail_templates_irc" USING btree ("_parent_id");
  CREATE INDEX "detail_templates_irc_path_idx" ON "detail_templates_irc" USING btree ("_path");
  CREATE UNIQUE INDEX "detail_templates_irc_locales_locale_parent_id_unique" ON "detail_templates_irc_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "__detail_templates_v_irc_v_order_idx" ON "__detail_templates_v_irc_v" USING btree ("_order");
  CREATE INDEX "__detail_templates_v_irc_v_parent_id_idx" ON "__detail_templates_v_irc_v" USING btree ("_parent_id");
  CREATE INDEX "__detail_templates_v_irc_v_path_idx" ON "__detail_templates_v_irc_v" USING btree ("_path");
  CREATE UNIQUE INDEX "__detail_templates_v_irc_v_locales_locale_parent_id_unique" ON "__detail_templates_v_irc_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_detail_templates_irc_order_idx" ON "shared_detail_templates_irc" USING btree ("_order");
  CREATE INDEX "shared_detail_templates_irc_parent_id_idx" ON "shared_detail_templates_irc" USING btree ("_parent_id");
  CREATE INDEX "shared_detail_templates_irc_path_idx" ON "shared_detail_templates_irc" USING btree ("_path");
  CREATE UNIQUE INDEX "shared_detail_templates_irc_locales_locale_parent_id_unique" ON "shared_detail_templates_irc_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "__shared_detail_templates_v_irc_v_order_idx" ON "__shared_detail_templates_v_irc_v" USING btree ("_order");
  CREATE INDEX "__shared_detail_templates_v_irc_v_parent_id_idx" ON "__shared_detail_templates_v_irc_v" USING btree ("_parent_id");
  CREATE INDEX "__shared_detail_templates_v_irc_v_path_idx" ON "__shared_detail_templates_v_irc_v" USING btree ("_path");
  CREATE UNIQUE INDEX "__shared_detail_templates_v_irc_v_locales_locale_parent_id_u" ON "__shared_detail_templates_v_irc_v_locales" USING btree ("_locale","_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_irc" CASCADE;
  DROP TABLE "pages_irc_locales" CASCADE;
  DROP TABLE "__pages_v_irc_v" CASCADE;
  DROP TABLE "__pages_v_irc_v_locales" CASCADE;
  DROP TABLE "shared_pages_irc" CASCADE;
  DROP TABLE "shared_pages_irc_locales" CASCADE;
  DROP TABLE "__shared_pages_v_irc_v" CASCADE;
  DROP TABLE "__shared_pages_v_irc_v_locales" CASCADE;
  DROP TABLE "detail_templates_irc" CASCADE;
  DROP TABLE "detail_templates_irc_locales" CASCADE;
  DROP TABLE "__detail_templates_v_irc_v" CASCADE;
  DROP TABLE "__detail_templates_v_irc_v_locales" CASCADE;
  DROP TABLE "shared_detail_templates_irc" CASCADE;
  DROP TABLE "shared_detail_templates_irc_locales" CASCADE;
  DROP TABLE "__shared_detail_templates_v_irc_v" CASCADE;
  DROP TABLE "__shared_detail_templates_v_irc_v_locales" CASCADE;
  DROP TYPE "public"."enum_pages_irc_heading_align";
  DROP TYPE "public"."enum___pages_v_irc_v_heading_align";
  DROP TYPE "public"."enum_shared_pages_irc_heading_align";
  DROP TYPE "public"."enum___shared_pages_v_irc_v_heading_align";
  DROP TYPE "public"."enum_detail_templates_irc_heading_align";
  DROP TYPE "public"."enum___detail_templates_v_irc_v_heading_align";
  DROP TYPE "public"."enum_shared_detail_templates_irc_heading_align";
  DROP TYPE "public"."enum___shared_detail_templates_v_irc_v_heading_align";`)
}
