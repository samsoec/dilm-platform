import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "child_tabs" boolean;
  ALTER TABLE "_pages_v" ADD COLUMN "version_child_tabs" boolean;
  ALTER TABLE "shared_pages" ADD COLUMN "child_tabs" boolean;
  ALTER TABLE "_shared_pages_v" ADD COLUMN "version_child_tabs" boolean;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP COLUMN "child_tabs";
  ALTER TABLE "_pages_v" DROP COLUMN "version_child_tabs";
  ALTER TABLE "shared_pages" DROP COLUMN "child_tabs";
  ALTER TABLE "_shared_pages_v" DROP COLUMN "version_child_tabs";`)
}
