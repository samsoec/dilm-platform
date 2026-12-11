import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ir_documents" ADD COLUMN "cover_generated" boolean DEFAULT false;
  ALTER TABLE "_ir_documents_v" ADD COLUMN "version_cover_generated" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ir_documents" DROP COLUMN "cover_generated";
  ALTER TABLE "_ir_documents_v" DROP COLUMN "version_cover_generated";`)
}
