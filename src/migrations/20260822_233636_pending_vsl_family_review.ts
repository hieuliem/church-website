import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_school_families_status"
      ADD VALUE IF NOT EXISTS 'pending-review' BEFORE 'active';

    DROP INDEX IF EXISTS "school_families_parish_family_i_d_idx";

    ALTER TABLE "school_families"
      ADD COLUMN IF NOT EXISTS "email_verified_at" timestamp(3) with time zone;
    ALTER TABLE "school_families"
      ADD COLUMN IF NOT EXISTS "verified_parent_email" varchar;
    ALTER TABLE "school_families"
      ADD COLUMN IF NOT EXISTS "active_parish_family_key" varchar;

    UPDATE "school_families"
      SET "active_parish_family_key" = upper(trim("parish_family_i_d"))
      WHERE "status" = 'active';

    CREATE INDEX "school_families_parish_family_i_d_idx"
      ON "school_families" USING btree ("parish_family_i_d");
    CREATE UNIQUE INDEX "school_families_active_parish_family_key_idx"
      ON "school_families" USING btree ("active_parish_family_key");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    -- This intentionally fails without changing data when competing claims still share a Family ID.
    -- Staff must reconcile those records before the former uniqueness rule can be restored safely.
    DROP INDEX IF EXISTS "school_families_parish_family_i_d_idx";
    DROP INDEX IF EXISTS "school_families_active_parish_family_key_idx";
    CREATE UNIQUE INDEX "school_families_parish_family_i_d_idx"
      ON "school_families" USING btree ("parish_family_i_d");

    UPDATE "school_families"
      SET "status" = 'inactive'
      WHERE "status" = 'pending-review';

    ALTER TABLE "school_families" ALTER COLUMN "status" DROP DEFAULT;
    ALTER TABLE "school_families"
      ALTER COLUMN "status" SET DATA TYPE text USING "status"::text;
    DROP TYPE "public"."enum_school_families_status";
    CREATE TYPE "public"."enum_school_families_status" AS ENUM('active', 'inactive');
    ALTER TABLE "school_families"
      ALTER COLUMN "status" SET DATA TYPE "public"."enum_school_families_status"
      USING "status"::"public"."enum_school_families_status";
    ALTER TABLE "school_families"
      ALTER COLUMN "status" SET DEFAULT 'active'::"public"."enum_school_families_status";

    ALTER TABLE "school_families" DROP COLUMN IF EXISTS "email_verified_at";
    ALTER TABLE "school_families" DROP COLUMN IF EXISTS "verified_parent_email";
    ALTER TABLE "school_families" DROP COLUMN IF EXISTS "active_parish_family_key";
  `)
}
