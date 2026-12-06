import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "menu_order" numeric;
  ALTER TABLE "_pages_v" ADD COLUMN "version_menu_order" numeric;
  ALTER TABLE "shared_pages" ADD COLUMN "menu_order" numeric;
  ALTER TABLE "_shared_pages_v" ADD COLUMN "version_menu_order" numeric;
  UPDATE "pages" SET "menu_order" = ranked.rank
    FROM (SELECT "id", ROW_NUMBER() OVER (PARTITION BY "parent_id" ORDER BY "id") AS rank FROM "pages" WHERE "parent_id" IS NOT NULL) AS ranked
    WHERE "pages"."id" = ranked."id";
  UPDATE "shared_pages" SET "menu_order" = ranked.rank
    FROM (SELECT "id", ROW_NUMBER() OVER (PARTITION BY "parent_id" ORDER BY "id") AS rank FROM "shared_pages" WHERE "parent_id" IS NOT NULL) AS ranked
    WHERE "shared_pages"."id" = ranked."id";
  UPDATE "_pages_v" SET "version_menu_order" = "pages"."menu_order"
    FROM "pages" WHERE "_pages_v"."parent_id" = "pages"."id";
  UPDATE "_shared_pages_v" SET "version_menu_order" = "shared_pages"."menu_order"
    FROM "shared_pages" WHERE "_shared_pages_v"."parent_id" = "shared_pages"."id";`);
}

export async function down({
  db,
  payload,
  req,
}: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP COLUMN "menu_order";
  ALTER TABLE "_pages_v" DROP COLUMN "version_menu_order";
  ALTER TABLE "shared_pages" DROP COLUMN "menu_order";
  ALTER TABLE "_shared_pages_v" DROP COLUMN "version_menu_order";`);
}
