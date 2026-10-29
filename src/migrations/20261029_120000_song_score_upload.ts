import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "liturgical_days_parish_song_set"
      ADD COLUMN "score_id" integer;
    ALTER TABLE "_liturgical_days_v_version_parish_song_set"
      ADD COLUMN "score_id" integer;
    ALTER TABLE "liturgical_days_parish_song_set"
      ADD CONSTRAINT "liturgical_days_parish_song_set_score_id_media_id_fk"
      FOREIGN KEY ("score_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_liturgical_days_v_version_parish_song_set"
      ADD CONSTRAINT "_liturgical_days_v_version_parish_song_set_score_id_media_id_fk"
      FOREIGN KEY ("score_id") REFERENCES "public"."media"("id")
      ON DELETE set null ON UPDATE no action;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "liturgical_days_parish_song_set"
      DROP CONSTRAINT "liturgical_days_parish_song_set_score_id_media_id_fk";
    ALTER TABLE "_liturgical_days_v_version_parish_song_set"
      DROP CONSTRAINT "_liturgical_days_v_version_parish_song_set_score_id_media_id_fk";
    ALTER TABLE "liturgical_days_parish_song_set" DROP COLUMN "score_id";
    ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP COLUMN "score_id";
  `)
}
