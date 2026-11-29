import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function backfillFormMessages(
  db: MigrateUpArgs["db"],
): Promise<void> {
  await db.execute(sql.raw(`
  DO $$
  DECLARE
    target text;
    defaults record;
  BEGIN
    FOR target IN
      SELECT table_name FROM information_schema.columns
      WHERE table_schema = current_schema() AND column_name = 'form_messages_required'
    LOOP
      FOR defaults IN
        SELECT * FROM (VALUES
          ('en', 'This field is required', 'Enter a valid email address', 'Enter a valid phone number', 'Tick the consent box to send the form', 'This file type is not allowed', 'This file is too large', 'Uploading… {percent}%', 'Sending…'),
          ('id', 'Kolom ini wajib diisi', 'Masukkan alamat email yang valid', 'Masukkan nomor telepon yang valid', 'Centang kotak persetujuan untuk mengirim formulir', 'Jenis file ini tidak diizinkan', 'Ukuran file ini terlalu besar', 'Mengunggah… {percent}%', 'Mengirim…')
        ) AS seeded(locale, required, invalid_email, invalid_phone, consent_required, file_type_not_allowed, file_too_large, uploading, sending)
      LOOP
        EXECUTE format(
          'UPDATE %1$I SET
            "form_messages_required" = COALESCE("form_messages_required", %2$L),
            "form_messages_invalid_email" = COALESCE("form_messages_invalid_email", %3$L),
            "form_messages_invalid_phone" = COALESCE("form_messages_invalid_phone", %4$L),
            "form_messages_consent_required" = COALESCE("form_messages_consent_required", %5$L),
            "form_messages_file_type_not_allowed" = COALESCE("form_messages_file_type_not_allowed", %6$L),
            "form_messages_file_too_large" = COALESCE("form_messages_file_too_large", %7$L),
            "form_messages_uploading" = COALESCE("form_messages_uploading", %8$L),
            "form_messages_sending" = COALESCE("form_messages_sending", %9$L)
          WHERE _locale::text = %10$L',
          target, defaults.required, defaults.invalid_email, defaults.invalid_phone, defaults.consent_required, defaults.file_type_not_allowed, defaults.file_too_large, defaults.uploading, defaults.sending, defaults.locale);
      END LOOP;
    END LOOP;
  END $$;`));
}

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_cin_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "pages_cin_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "pages_cin_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "pages_cin_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "pages_cin_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "pages_cin_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "pages_cin_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "pages_cin_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "pages_jdet_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "pages_jdet_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "pages_jdet_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "pages_jdet_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "pages_jdet_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "pages_jdet_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "pages_jdet_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "pages_jdet_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "__pages_v_cin_v_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "__pages_v_cin_v_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "__pages_v_cin_v_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "__pages_v_cin_v_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "__pages_v_cin_v_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "__pages_v_cin_v_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "__pages_v_cin_v_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "__pages_v_cin_v_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "__pages_v_jdet_v_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "__pages_v_jdet_v_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "__pages_v_jdet_v_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "__pages_v_jdet_v_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "__pages_v_jdet_v_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "__pages_v_jdet_v_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "__pages_v_jdet_v_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "__pages_v_jdet_v_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "shared_pages_cin_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "shared_pages_cin_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "shared_pages_cin_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "shared_pages_cin_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "shared_pages_cin_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "shared_pages_cin_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "shared_pages_cin_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "shared_pages_cin_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "shared_pages_jdet_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "shared_pages_jdet_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "shared_pages_jdet_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "shared_pages_jdet_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "shared_pages_jdet_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "shared_pages_jdet_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "shared_pages_jdet_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "shared_pages_jdet_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "__shared_pages_v_cin_v_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "__shared_pages_v_cin_v_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "__shared_pages_v_cin_v_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "__shared_pages_v_cin_v_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "__shared_pages_v_cin_v_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "__shared_pages_v_cin_v_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "__shared_pages_v_cin_v_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "__shared_pages_v_cin_v_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "__shared_pages_v_jdet_v_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "__shared_pages_v_jdet_v_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "__shared_pages_v_jdet_v_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "__shared_pages_v_jdet_v_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "__shared_pages_v_jdet_v_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "__shared_pages_v_jdet_v_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "__shared_pages_v_jdet_v_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "__shared_pages_v_jdet_v_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "detail_templates_cin_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "detail_templates_cin_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "detail_templates_cin_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "detail_templates_cin_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "detail_templates_cin_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "detail_templates_cin_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "detail_templates_cin_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "detail_templates_cin_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "detail_templates_jdet_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "detail_templates_jdet_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "detail_templates_jdet_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "detail_templates_jdet_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "detail_templates_jdet_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "detail_templates_jdet_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "detail_templates_jdet_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "detail_templates_jdet_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "__detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "__detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "__detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "__detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "__detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "__detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "__detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "__detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "__detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "__detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "__detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "__detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "__detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "__detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "__detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "__detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "shared_detail_templates_cin_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "shared_detail_templates_cin_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "shared_detail_templates_cin_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "shared_detail_templates_cin_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "shared_detail_templates_cin_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "shared_detail_templates_cin_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "shared_detail_templates_cin_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "shared_detail_templates_cin_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "shared_detail_templates_jdet_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "shared_detail_templates_jdet_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "shared_detail_templates_jdet_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "shared_detail_templates_jdet_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "shared_detail_templates_jdet_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "shared_detail_templates_jdet_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "shared_detail_templates_jdet_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "shared_detail_templates_jdet_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" ADD COLUMN "form_messages_sending" varchar;
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_required" varchar;
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_invalid_email" varchar;
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_invalid_phone" varchar;
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_consent_required" varchar;
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_file_type_not_allowed" varchar;
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_file_too_large" varchar;
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_uploading" varchar;
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" ADD COLUMN "form_messages_sending" varchar;`)
  await backfillFormMessages(db)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_cin_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "pages_cin_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "pages_cin_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "pages_cin_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "pages_cin_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "pages_cin_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "pages_cin_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "pages_cin_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "pages_jdet_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "pages_jdet_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "pages_jdet_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "pages_jdet_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "pages_jdet_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "pages_jdet_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "pages_jdet_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "pages_jdet_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "__pages_v_cin_v_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "__pages_v_cin_v_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "__pages_v_cin_v_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "__pages_v_cin_v_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "__pages_v_cin_v_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "__pages_v_cin_v_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "__pages_v_cin_v_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "__pages_v_cin_v_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "__pages_v_jdet_v_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "__pages_v_jdet_v_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "__pages_v_jdet_v_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "__pages_v_jdet_v_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "__pages_v_jdet_v_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "__pages_v_jdet_v_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "__pages_v_jdet_v_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "__pages_v_jdet_v_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "shared_pages_cin_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "shared_pages_cin_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "shared_pages_cin_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "shared_pages_cin_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "shared_pages_cin_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "shared_pages_cin_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "shared_pages_cin_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "shared_pages_cin_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "shared_pages_jdet_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "shared_pages_jdet_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "shared_pages_jdet_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "shared_pages_jdet_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "shared_pages_jdet_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "shared_pages_jdet_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "shared_pages_jdet_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "shared_pages_jdet_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "__shared_pages_v_cin_v_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "__shared_pages_v_cin_v_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "__shared_pages_v_cin_v_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "__shared_pages_v_cin_v_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "__shared_pages_v_cin_v_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "__shared_pages_v_cin_v_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "__shared_pages_v_cin_v_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "__shared_pages_v_cin_v_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "__shared_pages_v_jdet_v_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "__shared_pages_v_jdet_v_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "__shared_pages_v_jdet_v_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "__shared_pages_v_jdet_v_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "__shared_pages_v_jdet_v_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "__shared_pages_v_jdet_v_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "__shared_pages_v_jdet_v_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "__shared_pages_v_jdet_v_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "detail_templates_cin_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "detail_templates_cin_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "detail_templates_cin_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "detail_templates_cin_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "detail_templates_cin_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "detail_templates_cin_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "detail_templates_cin_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "detail_templates_cin_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "detail_templates_jdet_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "detail_templates_jdet_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "detail_templates_jdet_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "detail_templates_jdet_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "detail_templates_jdet_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "detail_templates_jdet_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "detail_templates_jdet_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "detail_templates_jdet_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "__detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "__detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "__detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "__detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "__detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "__detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "__detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "__detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "__detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "__detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "__detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "__detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "__detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "__detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "__detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "__detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "shared_detail_templates_cin_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "shared_detail_templates_cin_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "shared_detail_templates_cin_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "shared_detail_templates_cin_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "shared_detail_templates_cin_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "shared_detail_templates_cin_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "shared_detail_templates_cin_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "shared_detail_templates_cin_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "shared_detail_templates_jdet_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "shared_detail_templates_jdet_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "shared_detail_templates_jdet_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "shared_detail_templates_jdet_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "shared_detail_templates_jdet_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "shared_detail_templates_jdet_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "shared_detail_templates_jdet_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "shared_detail_templates_jdet_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "__shared_detail_templates_v_cin_v_locales" DROP COLUMN "form_messages_sending";
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_required";
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_invalid_email";
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_invalid_phone";
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_consent_required";
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_file_type_not_allowed";
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_file_too_large";
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_uploading";
  ALTER TABLE "__shared_detail_templates_v_jdet_v_locales" DROP COLUMN "form_messages_sending";`)
}
