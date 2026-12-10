import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  UPDATE "pages_pl_locales" SET "no_posts_state_title" = 'No publications yet'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_title" IS NULL OR btrim("no_posts_state_title") = '');
  UPDATE "pages_pl_locales" SET "no_posts_state_description" = 'New stories and updates will appear here soon.'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_description" IS NULL OR btrim("no_posts_state_description") = '');
  UPDATE "__pages_v_pl_v_locales" SET "no_posts_state_title" = 'No publications yet'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_title" IS NULL OR btrim("no_posts_state_title") = '');
  UPDATE "__pages_v_pl_v_locales" SET "no_posts_state_description" = 'New stories and updates will appear here soon.'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_description" IS NULL OR btrim("no_posts_state_description") = '');
  UPDATE "shared_pages_pl_locales" SET "no_posts_state_title" = 'No publications yet'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_title" IS NULL OR btrim("no_posts_state_title") = '');
  UPDATE "shared_pages_pl_locales" SET "no_posts_state_description" = 'New stories and updates will appear here soon.'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_description" IS NULL OR btrim("no_posts_state_description") = '');
  UPDATE "__shared_pages_v_pl_v_locales" SET "no_posts_state_title" = 'No publications yet'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_title" IS NULL OR btrim("no_posts_state_title") = '');
  UPDATE "__shared_pages_v_pl_v_locales" SET "no_posts_state_description" = 'New stories and updates will appear here soon.'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_description" IS NULL OR btrim("no_posts_state_description") = '');
  UPDATE "detail_templates_pl_locales" SET "no_posts_state_title" = 'No publications yet'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_title" IS NULL OR btrim("no_posts_state_title") = '');
  UPDATE "detail_templates_pl_locales" SET "no_posts_state_description" = 'New stories and updates will appear here soon.'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_description" IS NULL OR btrim("no_posts_state_description") = '');
  UPDATE "__detail_templates_v_pl_v_locales" SET "no_posts_state_title" = 'No publications yet'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_title" IS NULL OR btrim("no_posts_state_title") = '');
  UPDATE "__detail_templates_v_pl_v_locales" SET "no_posts_state_description" = 'New stories and updates will appear here soon.'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_description" IS NULL OR btrim("no_posts_state_description") = '');
  UPDATE "shared_detail_templates_pl_locales" SET "no_posts_state_title" = 'No publications yet'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_title" IS NULL OR btrim("no_posts_state_title") = '');
  UPDATE "shared_detail_templates_pl_locales" SET "no_posts_state_description" = 'New stories and updates will appear here soon.'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_description" IS NULL OR btrim("no_posts_state_description") = '');
  UPDATE "__shared_detail_templates_v_pl_v_locales" SET "no_posts_state_title" = 'No publications yet'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_title" IS NULL OR btrim("no_posts_state_title") = '');
  UPDATE "__shared_detail_templates_v_pl_v_locales" SET "no_posts_state_description" = 'New stories and updates will appear here soon.'
    WHERE "_locale" IN ('en', 'id') AND ("no_posts_state_description" IS NULL OR btrim("no_posts_state_description") = '');`);
}

export async function down({}: MigrateDownArgs): Promise<void> {}
