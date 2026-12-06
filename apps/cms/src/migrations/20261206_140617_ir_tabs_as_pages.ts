import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_ird_nav" CASCADE;
  DROP TABLE "pages_ird_nav_locales" CASCADE;
  DROP TABLE "___pages_v_ird_v_nav_v" CASCADE;
  DROP TABLE "___pages_v_ird_v_nav_v_locales" CASCADE;
  DROP TABLE "shared_pages_ird_nav" CASCADE;
  DROP TABLE "shared_pages_ird_nav_locales" CASCADE;
  DROP TABLE "___shared_pages_v_ird_v_nav_v" CASCADE;
  DROP TABLE "___shared_pages_v_ird_v_nav_v_locales" CASCADE;
  DROP TABLE "detail_templates_ird_nav" CASCADE;
  DROP TABLE "detail_templates_ird_nav_locales" CASCADE;
  DROP TABLE "___detail_templates_v_ird_v_nav_v" CASCADE;
  DROP TABLE "___detail_templates_v_ird_v_nav_v_locales" CASCADE;
  DROP TABLE "shared_detail_templates_ird_nav" CASCADE;
  DROP TABLE "shared_detail_templates_ird_nav_locales" CASCADE;
  DROP TABLE "___shared_detail_templates_v_ird_v_nav_v" CASCADE;
  DROP TABLE "___shared_detail_templates_v_ird_v_nav_v_locales" CASCADE;
  DROP TYPE "public"."enum_pages_ird_nav_link_type";
  DROP TYPE "public"."enum____pages_v_ird_v_nav_v_link_type";
  DROP TYPE "public"."enum_shared_pages_ird_nav_link_type";
  DROP TYPE "public"."enum____shared_pages_v_ird_v_nav_v_link_type";
  DROP TYPE "public"."enum_detail_templates_ird_nav_link_type";
  DROP TYPE "public"."enum____detail_templates_v_ird_v_nav_v_link_type";
  DROP TYPE "public"."enum_shared_detail_templates_ird_nav_link_type";
  DROP TYPE "public"."enum____shared_detail_templates_v_ird_v_nav_v_link_type";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_ird_nav_link_type" AS ENUM('reference', 'internal', 'external');
  CREATE TYPE "public"."enum____pages_v_ird_v_nav_v_link_type" AS ENUM('reference', 'internal', 'external');
  CREATE TYPE "public"."enum_shared_pages_ird_nav_link_type" AS ENUM('reference', 'internal', 'external');
  CREATE TYPE "public"."enum____shared_pages_v_ird_v_nav_v_link_type" AS ENUM('reference', 'internal', 'external');
  CREATE TYPE "public"."enum_detail_templates_ird_nav_link_type" AS ENUM('reference', 'internal', 'external');
  CREATE TYPE "public"."enum____detail_templates_v_ird_v_nav_v_link_type" AS ENUM('reference', 'internal', 'external');
  CREATE TYPE "public"."enum_shared_detail_templates_ird_nav_link_type" AS ENUM('reference', 'internal', 'external');
  CREATE TYPE "public"."enum____shared_detail_templates_v_ird_v_nav_v_link_type" AS ENUM('reference', 'internal', 'external');
  CREATE TABLE "pages_ird_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_pages_ird_nav_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean DEFAULT false,
  	"link_internal_path" varchar,
  	"link_external_url" varchar
  );
  
  CREATE TABLE "pages_ird_nav_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "___pages_v_ird_v_nav_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum____pages_v_ird_v_nav_v_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean DEFAULT false,
  	"link_internal_path" varchar,
  	"link_external_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___pages_v_ird_v_nav_v_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "shared_pages_ird_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_shared_pages_ird_nav_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean DEFAULT false,
  	"link_internal_path" varchar,
  	"link_external_url" varchar
  );
  
  CREATE TABLE "shared_pages_ird_nav_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "___shared_pages_v_ird_v_nav_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum____shared_pages_v_ird_v_nav_v_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean DEFAULT false,
  	"link_internal_path" varchar,
  	"link_external_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___shared_pages_v_ird_v_nav_v_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "detail_templates_ird_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_detail_templates_ird_nav_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean DEFAULT false,
  	"link_internal_path" varchar,
  	"link_external_url" varchar
  );
  
  CREATE TABLE "detail_templates_ird_nav_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "___detail_templates_v_ird_v_nav_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum____detail_templates_v_ird_v_nav_v_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean DEFAULT false,
  	"link_internal_path" varchar,
  	"link_external_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___detail_templates_v_ird_v_nav_v_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "shared_detail_templates_ird_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_shared_detail_templates_ird_nav_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean DEFAULT false,
  	"link_internal_path" varchar,
  	"link_external_url" varchar
  );
  
  CREATE TABLE "shared_detail_templates_ird_nav_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "___shared_detail_templates_v_ird_v_nav_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum____shared_detail_templates_v_ird_v_nav_v_link_type" DEFAULT 'internal',
  	"link_new_tab" boolean DEFAULT false,
  	"link_internal_path" varchar,
  	"link_external_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "___shared_detail_templates_v_ird_v_nav_v_locales" (
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pages_ird_nav" ADD CONSTRAINT "pages_ird_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_ird"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_ird_nav_locales" ADD CONSTRAINT "pages_ird_nav_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_ird_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___pages_v_ird_v_nav_v" ADD CONSTRAINT "___pages_v_ird_v_nav_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__pages_v_ird_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___pages_v_ird_v_nav_v_locales" ADD CONSTRAINT "___pages_v_ird_v_nav_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___pages_v_ird_v_nav_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_ird_nav" ADD CONSTRAINT "shared_pages_ird_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_ird"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_pages_ird_nav_locales" ADD CONSTRAINT "shared_pages_ird_nav_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_pages_ird_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___shared_pages_v_ird_v_nav_v" ADD CONSTRAINT "___shared_pages_v_ird_v_nav_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__shared_pages_v_ird_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___shared_pages_v_ird_v_nav_v_locales" ADD CONSTRAINT "___shared_pages_v_ird_v_nav_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___shared_pages_v_ird_v_nav_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_ird_nav" ADD CONSTRAINT "detail_templates_ird_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_ird"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "detail_templates_ird_nav_locales" ADD CONSTRAINT "detail_templates_ird_nav_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."detail_templates_ird_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___detail_templates_v_ird_v_nav_v" ADD CONSTRAINT "___detail_templates_v_ird_v_nav_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__detail_templates_v_ird_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___detail_templates_v_ird_v_nav_v_locales" ADD CONSTRAINT "___detail_templates_v_ird_v_nav_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___detail_templates_v_ird_v_nav_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_ird_nav" ADD CONSTRAINT "shared_detail_templates_ird_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_ird"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shared_detail_templates_ird_nav_locales" ADD CONSTRAINT "shared_detail_templates_ird_nav_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shared_detail_templates_ird_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___shared_detail_templates_v_ird_v_nav_v" ADD CONSTRAINT "___shared_detail_templates_v_ird_v_nav_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."__shared_detail_templates_v_ird_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "___shared_detail_templates_v_ird_v_nav_v_locales" ADD CONSTRAINT "___shared_detail_templates_v_ird_v_nav_v_locales_parent_i_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."___shared_detail_templates_v_ird_v_nav_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_ird_nav_order_idx" ON "pages_ird_nav" USING btree ("_order");
  CREATE INDEX "pages_ird_nav_parent_id_idx" ON "pages_ird_nav" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_ird_nav_locales_locale_parent_id_unique" ON "pages_ird_nav_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "___pages_v_ird_v_nav_v_order_idx" ON "___pages_v_ird_v_nav_v" USING btree ("_order");
  CREATE INDEX "___pages_v_ird_v_nav_v_parent_id_idx" ON "___pages_v_ird_v_nav_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "___pages_v_ird_v_nav_v_locales_locale_parent_id_unique" ON "___pages_v_ird_v_nav_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_pages_ird_nav_order_idx" ON "shared_pages_ird_nav" USING btree ("_order");
  CREATE INDEX "shared_pages_ird_nav_parent_id_idx" ON "shared_pages_ird_nav" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shared_pages_ird_nav_locales_locale_parent_id_unique" ON "shared_pages_ird_nav_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "___shared_pages_v_ird_v_nav_v_order_idx" ON "___shared_pages_v_ird_v_nav_v" USING btree ("_order");
  CREATE INDEX "___shared_pages_v_ird_v_nav_v_parent_id_idx" ON "___shared_pages_v_ird_v_nav_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "___shared_pages_v_ird_v_nav_v_locales_locale_parent_id_uniqu" ON "___shared_pages_v_ird_v_nav_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "detail_templates_ird_nav_order_idx" ON "detail_templates_ird_nav" USING btree ("_order");
  CREATE INDEX "detail_templates_ird_nav_parent_id_idx" ON "detail_templates_ird_nav" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "detail_templates_ird_nav_locales_locale_parent_id_unique" ON "detail_templates_ird_nav_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "___detail_templates_v_ird_v_nav_v_order_idx" ON "___detail_templates_v_ird_v_nav_v" USING btree ("_order");
  CREATE INDEX "___detail_templates_v_ird_v_nav_v_parent_id_idx" ON "___detail_templates_v_ird_v_nav_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "___detail_templates_v_ird_v_nav_v_locales_locale_parent_id_u" ON "___detail_templates_v_ird_v_nav_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "shared_detail_templates_ird_nav_order_idx" ON "shared_detail_templates_ird_nav" USING btree ("_order");
  CREATE INDEX "shared_detail_templates_ird_nav_parent_id_idx" ON "shared_detail_templates_ird_nav" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "shared_detail_templates_ird_nav_locales_locale_parent_id_uni" ON "shared_detail_templates_ird_nav_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "___shared_detail_templates_v_ird_v_nav_v_order_idx" ON "___shared_detail_templates_v_ird_v_nav_v" USING btree ("_order");
  CREATE INDEX "___shared_detail_templates_v_ird_v_nav_v_parent_id_idx" ON "___shared_detail_templates_v_ird_v_nav_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "___shared_detail_templates_v_ird_v_nav_v_locales_locale_pare" ON "___shared_detail_templates_v_ird_v_nav_v_locales" USING btree ("_locale","_parent_id");`)
}
