import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "liturgical_days_parish_song_set" DROP CONSTRAINT IF EXISTS "liturgical_days_parish_song_set_score_id_media_id_fk";

  ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP CONSTRAINT IF EXISTS "_liturgical_days_v_version_parish_song_set_score_id_media_id_fk";

  DROP INDEX IF EXISTS "liturgical_days_parish_song_set_score_idx";
  DROP INDEX IF EXISTS "_liturgical_days_v_version_parish_song_set_score_idx";
  ALTER TABLE "liturgical_days_parish_song_set" ADD COLUMN IF NOT EXISTS "hymn_id" integer;
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" ADD COLUMN IF NOT EXISTS "hymn_id" integer;
  INSERT INTO "hymns" ("title", "first_brief_verse", "moment", "pdf_id", "mp3url", "updated_at", "created_at", "_status")
  SELECT DISTINCT song."title", '', song."moment"::"enum_hymns_moment", song."score_id", song."mp3url", now(), now(), 'published'::"enum_hymns_status"
  FROM (
    SELECT "title", "moment"::text AS "moment", "score_id", "mp3url"
    FROM "liturgical_days_parish_song_set"
    UNION
    SELECT "title", "moment"::text AS "moment", "score_id", "mp3url"
    FROM "_liturgical_days_v_version_parish_song_set"
  ) AS song
  WHERE song."title" IS NOT NULL
    AND btrim(song."title") <> ''
    AND song."moment" IS NOT NULL;
  UPDATE "liturgical_days_parish_song_set" AS song
  SET "hymn_id" = hymn."id"
  FROM "hymns" AS hymn
  WHERE hymn."title" = song."title"
    AND hymn."moment"::text = song."moment"::text
    AND hymn."pdf_id" IS NOT DISTINCT FROM song."score_id"
    AND hymn."mp3url" IS NOT DISTINCT FROM song."mp3url";
  UPDATE "_liturgical_days_v_version_parish_song_set" AS song
  SET "hymn_id" = hymn."id"
  FROM "hymns" AS hymn
  WHERE hymn."title" = song."title"
    AND hymn."moment"::text = song."moment"::text
    AND hymn."pdf_id" IS NOT DISTINCT FROM song."score_id"
    AND hymn."mp3url" IS NOT DISTINCT FROM song."mp3url";
  UPDATE "liturgical_days_parish_song_set" AS "l" SET "hymn_id" = NULL WHERE "l"."hymn_id" IS NOT NULL AND NOT EXISTS (SELECT 1 FROM "public"."hymns" AS "h" WHERE "h"."id" = "l"."hymn_id");
  UPDATE "_liturgical_days_v_version_parish_song_set" AS "l" SET "hymn_id" = NULL WHERE "l"."hymn_id" IS NOT NULL AND NOT EXISTS (SELECT 1 FROM "public"."hymns" AS "h" WHERE "h"."id" = "l"."hymn_id");
  ALTER TABLE "liturgical_days_parish_song_set" ADD CONSTRAINT "liturgical_days_parish_song_set_hymn_id_hymns_id_fk" FOREIGN KEY ("hymn_id") REFERENCES "public"."hymns"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" ADD CONSTRAINT "_liturgical_days_v_version_parish_song_set_hymn_id_hymns_id_fk" FOREIGN KEY ("hymn_id") REFERENCES "public"."hymns"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "liturgical_days_parish_song_set_hymn_idx" ON "liturgical_days_parish_song_set" USING btree ("hymn_id");
  CREATE INDEX "_liturgical_days_v_version_parish_song_set_hymn_idx" ON "_liturgical_days_v_version_parish_song_set" USING btree ("hymn_id");
  ALTER TABLE "liturgical_days_parish_song_set" DROP COLUMN "title";
  ALTER TABLE "liturgical_days_parish_song_set" DROP COLUMN "mp3url";
  ALTER TABLE "liturgical_days_parish_song_set" DROP COLUMN "score_id";
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP COLUMN "title";
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP COLUMN "mp3url";
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP COLUMN "score_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "liturgical_days_parish_song_set" ADD COLUMN "title" varchar;
  ALTER TABLE "liturgical_days_parish_song_set" ADD COLUMN "mp3url" varchar;
  ALTER TABLE "liturgical_days_parish_song_set" ADD COLUMN "score_id" integer;
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" ADD COLUMN "title" varchar;
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" ADD COLUMN "mp3url" varchar;
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" ADD COLUMN "score_id" integer;
  UPDATE "liturgical_days_parish_song_set" AS song
  SET "title" = hymn."title", "mp3url" = hymn."mp3url", "score_id" = hymn."pdf_id"
  FROM "hymns" AS hymn
  WHERE song."hymn_id" = hymn."id";
  UPDATE "_liturgical_days_v_version_parish_song_set" AS song
  SET "title" = hymn."title", "mp3url" = hymn."mp3url", "score_id" = hymn."pdf_id"
  FROM "hymns" AS hymn
  WHERE song."hymn_id" = hymn."id";
   ALTER TABLE "liturgical_days_parish_song_set" DROP CONSTRAINT "liturgical_days_parish_song_set_hymn_id_hymns_id_fk";

  ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP CONSTRAINT "_liturgical_days_v_version_parish_song_set_hymn_id_hymns_id_fk";

  DROP INDEX "liturgical_days_parish_song_set_hymn_idx";
  DROP INDEX "_liturgical_days_v_version_parish_song_set_hymn_idx";
  ALTER TABLE "liturgical_days_parish_song_set" ADD CONSTRAINT "liturgical_days_parish_song_set_score_id_media_id_fk" FOREIGN KEY ("score_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" ADD CONSTRAINT "_liturgical_days_v_version_parish_song_set_score_id_media_id_fk" FOREIGN KEY ("score_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "liturgical_days_parish_song_set_score_idx" ON "liturgical_days_parish_song_set" USING btree ("score_id");
  CREATE INDEX "_liturgical_days_v_version_parish_song_set_score_idx" ON "_liturgical_days_v_version_parish_song_set" USING btree ("score_id");
  ALTER TABLE "liturgical_days_parish_song_set" DROP COLUMN "hymn_id";
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP COLUMN "hymn_id";`)
}
