import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "tenant_settings" ADD COLUMN "profile_google_maps_embed" varchar;
  ALTER TABLE "_tenant_settings_v" ADD COLUMN "version_profile_google_maps_embed" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "tenant_settings" DROP COLUMN "profile_google_maps_embed";
  ALTER TABLE "_tenant_settings_v" DROP COLUMN "version_profile_google_maps_embed";`)
}
