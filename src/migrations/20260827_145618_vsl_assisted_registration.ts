import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_school_families_registration_source"
      AS ENUM('parent', 'staff-assisted');

    ALTER TYPE "public"."enum_school_data_audit_events_action"
      ADD VALUE 'assisted-registration-create';

    ALTER TYPE "public"."enum_school_data_audit_events_action"
      ADD VALUE 'assisted-registration-complete';

    ALTER TYPE "public"."enum_school_data_audit_events_action"
      ADD VALUE 'family-email-change';

    ALTER TYPE "public"."enum_school_data_audit_events_action"
      ADD VALUE 'portal-access-enabled';

    ALTER TYPE "public"."enum_school_data_audit_events_action"
      ADD VALUE 'portal-access-revoked';

    ALTER TYPE "public"."enum_school_data_audit_events_scope"
      ADD VALUE 'family-registration';

    ALTER TYPE "public"."enum_school_data_audit_events_scope"
      ADD VALUE 'family-portal';

    ALTER TABLE "school_families"
      ADD COLUMN "registration_source"
        "enum_school_families_registration_source"
        DEFAULT 'parent'
        NOT NULL;

    ALTER TABLE "school_families"
      ADD COLUMN "assisted_by_id" integer;

    ALTER TABLE "school_families"
      ADD COLUMN "assisted_at" timestamp(3) with time zone;

    ALTER TABLE "school_families"
      ADD COLUMN "assistance_note" varchar;

    ALTER TABLE "school_families"
      ADD CONSTRAINT "school_families_assisted_by_id_users_id_fk"
      FOREIGN KEY ("assisted_by_id")
      REFERENCES "public"."users"("id")
      ON DELETE SET NULL
      ON UPDATE NO ACTION;

    CREATE INDEX "school_families_registration_source_idx"
      ON "school_families"
      USING btree ("registration_source");

    CREATE INDEX "school_families_assisted_by_idx"
      ON "school_families"
      USING btree ("assisted_by_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1
        FROM "school_families"
        WHERE "registration_source" = 'staff-assisted'
      ) THEN
        RAISE EXCEPTION
          'Cannot roll back assisted registration migration while staff-assisted families exist';
      END IF;

      IF EXISTS (
        SELECT 1
        FROM "school_data_audit_events"
        WHERE "action" IN (
          'assisted-registration-create',
          'assisted-registration-complete',
          'family-email-change',
          'portal-access-enabled',
          'portal-access-revoked'
        )
        OR "scope" IN (
          'family-registration',
          'family-portal'
        )
      ) THEN
        RAISE EXCEPTION
          'Cannot roll back assisted registration migration while assisted-registration audit records exist';
      END IF;
    END
    $$;

    ALTER TABLE "school_families"
      DROP CONSTRAINT "school_families_assisted_by_id_users_id_fk";

    DROP INDEX "school_families_registration_source_idx";
    DROP INDEX "school_families_assisted_by_idx";

    ALTER TABLE "school_families"
      DROP COLUMN "registration_source";

    ALTER TABLE "school_families"
      DROP COLUMN "assisted_by_id";

    ALTER TABLE "school_families"
      DROP COLUMN "assisted_at";

    ALTER TABLE "school_families"
      DROP COLUMN "assistance_note";

    DROP TYPE "public"."enum_school_families_registration_source";

    ALTER TABLE "school_data_audit_events"
      ALTER COLUMN "action" SET DATA TYPE text;

    DROP TYPE "public"."enum_school_data_audit_events_action";

    CREATE TYPE "public"."enum_school_data_audit_events_action"
      AS ENUM(
        'export',
        'import-preview',
        'import-apply'
      );

    ALTER TABLE "school_data_audit_events"
      ALTER COLUMN "action"
      SET DATA TYPE "public"."enum_school_data_audit_events_action"
      USING "action"::"public"."enum_school_data_audit_events_action";

    ALTER TABLE "school_data_audit_events"
      ALTER COLUMN "scope" SET DATA TYPE text;

    DROP TYPE "public"."enum_school_data_audit_events_scope";

    CREATE TYPE "public"."enum_school_data_audit_events_scope"
      AS ENUM(
        'minimal-roster',
        'emergency-roster',
        'data-exchange'
      );

    ALTER TABLE "school_data_audit_events"
      ALTER COLUMN "scope"
      SET DATA TYPE "public"."enum_school_data_audit_events_scope"
      USING "scope"::"public"."enum_school_data_audit_events_scope";
  `)
}
