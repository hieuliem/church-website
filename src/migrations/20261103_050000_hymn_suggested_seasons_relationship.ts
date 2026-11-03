import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "hymns_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "liturgical_seasons_id" integer
    );

    CREATE TABLE IF NOT EXISTS "_hymns_v_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "liturgical_seasons_id" integer
    );

    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'hymns_rels_parent_fk') THEN
        ALTER TABLE "hymns_rels" ADD CONSTRAINT "hymns_rels_parent_fk"
          FOREIGN KEY ("parent_id") REFERENCES "hymns"("id") ON DELETE CASCADE;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'hymns_rels_liturgical_seasons_fk') THEN
        ALTER TABLE "hymns_rels" ADD CONSTRAINT "hymns_rels_liturgical_seasons_fk"
          FOREIGN KEY ("liturgical_seasons_id") REFERENCES "liturgical_seasons"("id") ON DELETE CASCADE;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = '_hymns_v_rels_parent_fk') THEN
        ALTER TABLE "_hymns_v_rels" ADD CONSTRAINT "_hymns_v_rels_parent_fk"
          FOREIGN KEY ("parent_id") REFERENCES "_hymns_v"("id") ON DELETE CASCADE;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = '_hymns_v_rels_liturgical_seasons_fk') THEN
        ALTER TABLE "_hymns_v_rels" ADD CONSTRAINT "_hymns_v_rels_liturgical_seasons_fk"
          FOREIGN KEY ("liturgical_seasons_id") REFERENCES "liturgical_seasons"("id") ON DELETE CASCADE;
      END IF;
    END
    $$;

    CREATE INDEX IF NOT EXISTS "hymns_rels_order_idx" ON "hymns_rels" USING btree ("order");
    CREATE INDEX IF NOT EXISTS "hymns_rels_parent_idx" ON "hymns_rels" USING btree ("parent_id");
    CREATE INDEX IF NOT EXISTS "hymns_rels_path_idx" ON "hymns_rels" USING btree ("path");
    CREATE INDEX IF NOT EXISTS "hymns_rels_liturgical_seasons_id_idx" ON "hymns_rels" USING btree ("liturgical_seasons_id");
    CREATE INDEX IF NOT EXISTS "_hymns_v_rels_order_idx" ON "_hymns_v_rels" USING btree ("order");
    CREATE INDEX IF NOT EXISTS "_hymns_v_rels_parent_idx" ON "_hymns_v_rels" USING btree ("parent_id");
    CREATE INDEX IF NOT EXISTS "_hymns_v_rels_path_idx" ON "_hymns_v_rels" USING btree ("path");
    CREATE INDEX IF NOT EXISTS "_hymns_v_rels_liturgical_seasons_id_idx" ON "_hymns_v_rels" USING btree ("liturgical_seasons_id");

    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'hymns' AND column_name = 'suggested_season_id'
      ) THEN
        INSERT INTO "hymns_rels" ("order", "parent_id", "path", "liturgical_seasons_id")
        SELECT COALESCE(MAX("r"."order"), 0) + 1, "h"."id", 'suggestedSeason', "h"."suggested_season_id"
        FROM "hymns" AS "h"
        LEFT JOIN "hymns_rels" AS "r"
          ON "r"."parent_id" = "h"."id" AND "r"."path" = 'suggestedSeason'
        WHERE "h"."suggested_season_id" IS NOT NULL
          AND NOT EXISTS (
            SELECT 1 FROM "hymns_rels" AS "existing"
            WHERE "existing"."parent_id" = "h"."id"
              AND "existing"."path" = 'suggestedSeason'
              AND "existing"."liturgical_seasons_id" = "h"."suggested_season_id"
          )
        GROUP BY "h"."id", "h"."suggested_season_id";
      END IF;

      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = '_hymns_v' AND column_name = 'version_suggested_season_id'
      ) THEN
        INSERT INTO "_hymns_v_rels" ("order", "parent_id", "path", "liturgical_seasons_id")
        SELECT COALESCE(MAX("r"."order"), 0) + 1, "h"."id", 'version.suggestedSeason', "h"."version_suggested_season_id"
        FROM "_hymns_v" AS "h"
        LEFT JOIN "_hymns_v_rels" AS "r"
          ON "r"."parent_id" = "h"."id" AND "r"."path" = 'version.suggestedSeason'
        WHERE "h"."version_suggested_season_id" IS NOT NULL
          AND NOT EXISTS (
            SELECT 1 FROM "_hymns_v_rels" AS "existing"
            WHERE "existing"."parent_id" = "h"."id"
              AND "existing"."path" = 'version.suggestedSeason'
              AND "existing"."liturgical_seasons_id" = "h"."version_suggested_season_id"
          )
        GROUP BY "h"."id", "h"."version_suggested_season_id";
      END IF;
    END
    $$;

    ALTER TABLE "hymns" DROP COLUMN IF EXISTS "suggested_season_id";
    ALTER TABLE "_hymns_v" DROP COLUMN IF EXISTS "version_suggested_season_id";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "hymns" ADD COLUMN IF NOT EXISTS "suggested_season_id" integer;
    ALTER TABLE "_hymns_v" ADD COLUMN IF NOT EXISTS "version_suggested_season_id" integer;

    UPDATE "hymns" AS "h"
    SET "suggested_season_id" = (
      SELECT "r"."liturgical_seasons_id"
      FROM "hymns_rels" AS "r"
      WHERE "r"."parent_id" = "h"."id" AND "r"."path" = 'suggestedSeason'
      ORDER BY "r"."order", "r"."id"
      LIMIT 1
    );

    UPDATE "_hymns_v" AS "h"
    SET "version_suggested_season_id" = (
      SELECT "r"."liturgical_seasons_id"
      FROM "_hymns_v_rels" AS "r"
      WHERE "r"."parent_id" = "h"."id" AND "r"."path" = 'version.suggestedSeason'
      ORDER BY "r"."order", "r"."id"
      LIMIT 1
    );

    ALTER TABLE "hymns" ADD CONSTRAINT "hymns_suggested_season_id_liturgical_seasons_id_fk"
      FOREIGN KEY ("suggested_season_id") REFERENCES "public"."liturgical_seasons"("id") ON DELETE SET NULL;
    ALTER TABLE "_hymns_v" ADD CONSTRAINT "_hymns_v_version_suggested_season_id_liturgical_seasons_id_fk"
      FOREIGN KEY ("version_suggested_season_id") REFERENCES "public"."liturgical_seasons"("id") ON DELETE SET NULL;

    CREATE INDEX "hymns_suggested_season_idx" ON "hymns" USING btree ("suggested_season_id");
    CREATE INDEX "_hymns_v_version_version_suggested_season_idx" ON "_hymns_v" USING btree ("version_suggested_season_id");

    DROP TABLE "_hymns_v_rels";
    DROP TABLE "hymns_rels";`)
}
