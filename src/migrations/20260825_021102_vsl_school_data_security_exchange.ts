import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

import { decryptVSLValue, encryptVSLValue } from '@/features/school-registration/encryption'

type MigrationDB = MigrateUpArgs['db']

function transform(value: unknown, decrypt: boolean): string | null {
  if (value === null || value === undefined || value === '') return value ? String(value) : null
  return String(decrypt ? decryptVSLValue(value) : encryptVSLValue(value))
}

async function rewriteSensitiveFields(db: MigrationDB, decrypt = false) {
  const families = (await db.execute(sql`SELECT * FROM "school_families"`)) as unknown as {
    rows: Record<string, unknown>[]
  }
  for (const row of families.rows) {
    await db.execute(sql`UPDATE "school_families" SET
      "address" = ${transform(row.address, decrypt)},
      "emergency_contact_name" = ${transform(row.emergency_contact_name, decrypt)},
      "emergency_contact_phone" = ${transform(row.emergency_contact_phone, decrypt)},
      "father_name" = ${transform(row.father_name, decrypt)},
      "father_phone" = ${transform(row.father_phone, decrypt)},
      "father_email" = ${transform(row.father_email, decrypt)},
      "mother_name" = ${transform(row.mother_name, decrypt)},
      "mother_phone" = ${transform(row.mother_phone, decrypt)},
      "mother_email" = ${transform(row.mother_email, decrypt)}
      WHERE "id" = ${row.id}`)
  }

  const students = (await db.execute(sql`SELECT * FROM "school_students"`)) as unknown as {
    rows: Record<string, unknown>[]
  }
  for (const row of students.rows) {
    await db.execute(sql`UPDATE "school_students" SET
      "baptismal_name" = ${transform(row.baptismal_name, decrypt)},
      "date_of_birth" = ${transform(row.date_of_birth, decrypt)},
      "baptism_date" = ${transform(row.baptism_date, decrypt)},
      "baptism_church" = ${transform(row.baptism_church, decrypt)},
      "allergies" = ${transform(row.allergies, decrypt)}
      WHERE "id" = ${row.id}`)
  }

  const enrollments = (await db.execute(sql`SELECT * FROM "school_enrollments"`)) as unknown as {
    rows: Record<string, unknown>[]
  }
  for (const row of enrollments.rows) {
    await db.execute(sql`UPDATE "school_enrollments" SET
      "parent_signature_name" = ${transform(row.parent_signature_name, decrypt)},
      "check_number" = ${transform(row.check_number, decrypt)},
      "staff_notes" = ${transform(row.staff_notes, decrypt)}
      WHERE "id" = ${row.id}`)
  }

  const drafts = (await db.execute(sql`SELECT * FROM "school_registration_drafts"`)) as unknown as {
    rows: Record<string, unknown>[]
  }
  for (const row of drafts.rows) {
    await db.execute(sql`UPDATE "school_registration_drafts" SET
      "registration_data" = ${transform(row.registration_data, decrypt)}
      WHERE "id" = ${row.id}`)
  }
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_school_data_audit_events_action" AS ENUM('export', 'import-preview', 'import-apply');
  CREATE TYPE "public"."enum_school_data_audit_events_scope" AS ENUM('minimal-roster', 'emergency-roster', 'data-exchange');
  CREATE TABLE "school_data_audit_events" (
    "id" serial PRIMARY KEY NOT NULL,
    "actor_id" integer NOT NULL,
    "action" "enum_school_data_audit_events_action" NOT NULL,
    "scope" "enum_school_data_audit_events_scope" NOT NULL,
    "school_year" varchar NOT NULL,
    "records_affected" numeric NOT NULL,
    "workbook_fingerprint" varchar,
    "summary" varchar,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "school_students" ALTER COLUMN "date_of_birth" SET DATA TYPE varchar USING to_char("date_of_birth" AT TIME ZONE 'UTC', 'YYYY-MM-DD');
  ALTER TABLE "school_students" ALTER COLUMN "baptism_date" SET DATA TYPE varchar USING CASE WHEN "baptism_date" IS NULL THEN NULL ELSE to_char("baptism_date" AT TIME ZONE 'UTC', 'YYYY-MM-DD') END;
  ALTER TABLE "school_registration_drafts" ALTER COLUMN "registration_data" SET DATA TYPE varchar USING "registration_data"::text;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "school_data_audit_events_id" integer;
  ALTER TABLE "school_data_audit_events" ADD CONSTRAINT "school_data_audit_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "school_data_audit_events_actor_idx" ON "school_data_audit_events" USING btree ("actor_id");
  CREATE INDEX "school_data_audit_events_updated_at_idx" ON "school_data_audit_events" USING btree ("updated_at");
  CREATE INDEX "school_data_audit_events_created_at_idx" ON "school_data_audit_events" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_school_data_audit_events_fk" FOREIGN KEY ("school_data_audit_events_id") REFERENCES "public"."school_data_audit_events"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_school_data_audit_events_i_idx" ON "payload_locked_documents_rels" USING btree ("school_data_audit_events_id");`)

  await rewriteSensitiveFields(db)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await rewriteSensitiveFields(db, true)
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_school_data_audit_events_fk";
  DROP INDEX "payload_locked_documents_rels_school_data_audit_events_i_idx";
  ALTER TABLE "school_data_audit_events" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "school_data_audit_events" CASCADE;
  ALTER TABLE "school_students" ALTER COLUMN "date_of_birth" SET DATA TYPE timestamp(3) with time zone USING ("date_of_birth"::date AT TIME ZONE 'UTC');
  ALTER TABLE "school_students" ALTER COLUMN "baptism_date" SET DATA TYPE timestamp(3) with time zone USING CASE WHEN "baptism_date" IS NULL OR "baptism_date" = '' THEN NULL ELSE ("baptism_date"::date AT TIME ZONE 'UTC') END;
  ALTER TABLE "school_registration_drafts" ALTER COLUMN "registration_data" SET DATA TYPE jsonb USING "registration_data"::jsonb;
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "school_data_audit_events_id";
  DROP TYPE "public"."enum_school_data_audit_events_action";
  DROP TYPE "public"."enum_school_data_audit_events_scope";`)
}
