import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_school_families_family_registration_type"
      AS ENUM('parish', 'non-parish');

    CREATE TYPE "public"."enum_school_registration_drafts_family_registration_type"
      AS ENUM('parish', 'non-parish');

    -- Existing parish IDs become optional for non-parish families.
    ALTER TABLE "school_families"
      ALTER COLUMN "parish_family_i_d" DROP NOT NULL;

    ALTER TABLE "school_registration_drafts"
      ALTER COLUMN "parish_family_i_d" DROP NOT NULL;

    -- Add new columns nullable first so existing rows remain valid
    -- while they are being backfilled.
    ALTER TABLE "school_families"
      ADD COLUMN "school_family_i_d" varchar;

    ALTER TABLE "school_families"
      ADD COLUMN "family_registration_type"
        "enum_school_families_family_registration_type";

    ALTER TABLE "school_registration_drafts"
      ADD COLUMN "family_registration_type"
        "enum_school_registration_drafts_family_registration_type";

    -- Every pre-existing family is a legacy parish family.
    UPDATE "school_families"
    SET "family_registration_type" = 'parish'
    WHERE "family_registration_type" IS NULL;

    -- Give every existing household its permanent VSL School Family ID.
    --
    -- id + created_at gives each existing row a stable input.
    -- The resulting identifier follows the application's
    -- VSL-F-XXXXXXXXXXXX format.
    UPDATE "school_families"
    SET "school_family_i_d" =
      'VSL-F-' ||
      UPPER(
        SUBSTRING(
          MD5(
            'vsl-family:' ||
            "id"::text ||
            ':' ||
            "created_at"::text
          ),
          1,
          12
        )
      )
    WHERE "school_family_i_d" IS NULL;

    -- Fail rather than silently applying a bad uniqueness constraint.
    DO $$
    BEGIN
      IF EXISTS (
        SELECT "school_family_i_d"
        FROM "school_families"
        GROUP BY "school_family_i_d"
        HAVING COUNT(*) > 1
      ) THEN
        RAISE EXCEPTION
          'Duplicate VSL School Family IDs generated during migration';
      END IF;
    END
    $$;

    -- Existing verification drafts were all created under the
    -- original parish-family registration workflow.
    UPDATE "school_registration_drafts"
    SET "family_registration_type" = 'parish'
    WHERE "family_registration_type" IS NULL;

    -- Now that all existing rows are populated, enforce the new
    -- application invariants.
    ALTER TABLE "school_families"
      ALTER COLUMN "school_family_i_d" SET NOT NULL;

    ALTER TABLE "school_families"
      ALTER COLUMN "family_registration_type" SET DEFAULT 'parish';

    ALTER TABLE "school_families"
      ALTER COLUMN "family_registration_type" SET NOT NULL;

    ALTER TABLE "school_registration_drafts"
      ALTER COLUMN "family_registration_type" SET DEFAULT 'parish';

    ALTER TABLE "school_registration_drafts"
      ALTER COLUMN "family_registration_type" SET NOT NULL;

    CREATE UNIQUE INDEX "school_families_school_family_i_d_idx"
      ON "school_families"
      USING btree ("school_family_i_d");

    CREATE INDEX "school_families_family_registration_type_idx"
      ON "school_families"
      USING btree ("family_registration_type");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    -- The old schema requires every family and every outstanding
    -- registration draft to have a Parish Family ID. Refuse a
    -- destructive rollback once real non-parish data exists.
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1
        FROM "school_families"
        WHERE "parish_family_i_d" IS NULL
      ) THEN
        RAISE EXCEPTION
          'Cannot roll back VSL family identity migration while non-parish families exist';
      END IF;

      IF EXISTS (
        SELECT 1
        FROM "school_registration_drafts"
        WHERE "parish_family_i_d" IS NULL
      ) THEN
        RAISE EXCEPTION
          'Cannot roll back VSL family identity migration while non-parish registration drafts exist';
      END IF;
    END
    $$;

    DROP INDEX IF EXISTS "school_families_school_family_i_d_idx";
    DROP INDEX IF EXISTS "school_families_family_registration_type_idx";

    ALTER TABLE "school_families"
      ALTER COLUMN "parish_family_i_d" SET NOT NULL;

    ALTER TABLE "school_registration_drafts"
      ALTER COLUMN "parish_family_i_d" SET NOT NULL;

    ALTER TABLE "school_families"
      DROP COLUMN "school_family_i_d";

    ALTER TABLE "school_families"
      DROP COLUMN "family_registration_type";

    ALTER TABLE "school_registration_drafts"
      DROP COLUMN "family_registration_type";

    DROP TYPE "public"."enum_school_families_family_registration_type";
    DROP TYPE "public"."enum_school_registration_drafts_family_registration_type";
  `)
}
