import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "tenant_settings_contact_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "tenant_settings_contact_phones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "_tenant_settings_v_version_contact_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_tenant_settings_v_version_contact_phones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  ALTER TABLE "tenant_settings_contact_emails" ADD CONSTRAINT "tenant_settings_contact_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tenant_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tenant_settings_contact_phones" ADD CONSTRAINT "tenant_settings_contact_phones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tenant_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tenant_settings_v_version_contact_emails" ADD CONSTRAINT "_tenant_settings_v_version_contact_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tenant_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tenant_settings_v_version_contact_phones" ADD CONSTRAINT "_tenant_settings_v_version_contact_phones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tenant_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "tenant_settings_contact_emails_order_idx" ON "tenant_settings_contact_emails" USING btree ("_order");
  CREATE INDEX "tenant_settings_contact_emails_parent_id_idx" ON "tenant_settings_contact_emails" USING btree ("_parent_id");
  CREATE INDEX "tenant_settings_contact_phones_order_idx" ON "tenant_settings_contact_phones" USING btree ("_order");
  CREATE INDEX "tenant_settings_contact_phones_parent_id_idx" ON "tenant_settings_contact_phones" USING btree ("_parent_id");
  CREATE INDEX "_tenant_settings_v_version_contact_emails_order_idx" ON "_tenant_settings_v_version_contact_emails" USING btree ("_order");
  CREATE INDEX "_tenant_settings_v_version_contact_emails_parent_id_idx" ON "_tenant_settings_v_version_contact_emails" USING btree ("_parent_id");
  CREATE INDEX "_tenant_settings_v_version_contact_phones_order_idx" ON "_tenant_settings_v_version_contact_phones" USING btree ("_order");
  CREATE INDEX "_tenant_settings_v_version_contact_phones_parent_id_idx" ON "_tenant_settings_v_version_contact_phones" USING btree ("_parent_id");

  INSERT INTO "tenant_settings_contact_emails" ("_order", "_parent_id", "id", "value")
    SELECT 1, "id", gen_random_uuid()::text, btrim("contact_email") FROM "tenant_settings"
    WHERE btrim(coalesce("contact_email", '')) <> '';
  INSERT INTO "tenant_settings_contact_phones" ("_order", "_parent_id", "id", "value")
    SELECT 1, "id", gen_random_uuid()::text, btrim("contact_phone") FROM "tenant_settings"
    WHERE btrim(coalesce("contact_phone", '')) <> '';
  INSERT INTO "_tenant_settings_v_version_contact_emails" ("_order", "_parent_id", "value", "_uuid")
    SELECT 1, "id", btrim("version_contact_email"), gen_random_uuid()::text FROM "_tenant_settings_v"
    WHERE btrim(coalesce("version_contact_email", '')) <> '';
  INSERT INTO "_tenant_settings_v_version_contact_phones" ("_order", "_parent_id", "value", "_uuid")
    SELECT 1, "id", btrim("version_contact_phone"), gen_random_uuid()::text FROM "_tenant_settings_v"
    WHERE btrim(coalesce("version_contact_phone", '')) <> '';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "tenant_settings_contact_emails" CASCADE;
  DROP TABLE "tenant_settings_contact_phones" CASCADE;
  DROP TABLE "_tenant_settings_v_version_contact_emails" CASCADE;
  DROP TABLE "_tenant_settings_v_version_contact_phones" CASCADE;`)
}
