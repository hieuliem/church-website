import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "homepage"
      ADD COLUMN "parish_information_death_notice_enabled" boolean DEFAULT false,
      ADD COLUMN "parish_information_death_notice_starts_at" timestamp(3) with time zone,
      ADD COLUMN "parish_information_death_notice_ends_at" timestamp(3) with time zone,
      ADD COLUMN "parish_information_death_notice_tab_label" varchar DEFAULT 'Phân Ưu',
      ADD COLUMN "parish_information_death_notice_eyebrow" varchar DEFAULT 'In Memoriam',
      ADD COLUMN "parish_information_death_notice_heading" varchar,
      ADD COLUMN "parish_information_death_notice_body" varchar,
      ADD COLUMN "parish_information_death_notice_link_label" varchar DEFAULT 'View Details',
      ADD COLUMN "parish_information_death_notice_link_url" varchar,
      ADD COLUMN "parish_information_death_notice_image_id" integer,
      ADD COLUMN "parish_information_death_notice_pdf_id" integer;

    ALTER TABLE "homepage"
      ADD CONSTRAINT "homepage_parish_information_death_notice_image_id_media_id_fk"
        FOREIGN KEY ("parish_information_death_notice_image_id")
        REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action,
      ADD CONSTRAINT "homepage_parish_information_death_notice_pdf_id_media_id_fk"
        FOREIGN KEY ("parish_information_death_notice_pdf_id")
        REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

    CREATE INDEX "homepage_parish_information_death_notice_image_idx"
      ON "homepage" USING btree ("parish_information_death_notice_image_id");
    CREATE INDEX "homepage_parish_information_death_notice_pdf_idx"
      ON "homepage" USING btree ("parish_information_death_notice_pdf_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX "homepage_parish_information_death_notice_image_idx";
    DROP INDEX "homepage_parish_information_death_notice_pdf_idx";

    ALTER TABLE "homepage"
      DROP CONSTRAINT "homepage_parish_information_death_notice_image_id_media_id_fk",
      DROP CONSTRAINT "homepage_parish_information_death_notice_pdf_id_media_id_fk",
      DROP COLUMN "parish_information_death_notice_enabled",
      DROP COLUMN "parish_information_death_notice_starts_at",
      DROP COLUMN "parish_information_death_notice_ends_at",
      DROP COLUMN "parish_information_death_notice_tab_label",
      DROP COLUMN "parish_information_death_notice_eyebrow",
      DROP COLUMN "parish_information_death_notice_heading",
      DROP COLUMN "parish_information_death_notice_body",
      DROP COLUMN "parish_information_death_notice_link_label",
      DROP COLUMN "parish_information_death_notice_link_url",
      DROP COLUMN "parish_information_death_notice_image_id",
      DROP COLUMN "parish_information_death_notice_pdf_id";
  `)
}
