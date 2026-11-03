import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "liturgical_days_parish_song_set"
      ADD COLUMN "mp3url" varchar;
    ALTER TABLE "_liturgical_days_v_version_parish_song_set"
      ADD COLUMN "mp3url" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "liturgical_days_parish_song_set" DROP COLUMN "mp3url";
    ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP COLUMN "mp3url";
  `)
}
