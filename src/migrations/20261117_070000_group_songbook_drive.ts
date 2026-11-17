import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "calendar_hymn_sets"
      ADD COLUMN "songbook_filename" varchar,
      ADD COLUMN "google_drive_folder" varchar;
    ALTER TABLE "_calendar_hymn_sets_v"
      ADD COLUMN "version_songbook_filename" varchar,
      ADD COLUMN "version_google_drive_folder" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_calendar_hymn_sets_v"
      DROP COLUMN "version_songbook_filename",
      DROP COLUMN "version_google_drive_folder";
    ALTER TABLE "calendar_hymn_sets"
      DROP COLUMN "songbook_filename",
      DROP COLUMN "google_drive_folder";
  `)
}
