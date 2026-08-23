import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_school_families_status" AS ENUM('active', 'inactive');
  CREATE TYPE "public"."enum_school_enrollments_registration_status" AS ENUM('new', 'contacted', 'documents-pending', 'payment-pending', 'complete', 'withdrawn');
  CREATE TYPE "public"."enum_school_enrollments_program" AS ENUM('vietnamese', 'catechism', 'both');
  CREATE TYPE "public"."enum_school_enrollments_child_order" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_school_enrollments_payment_status" AS ENUM('unpaid', 'received', 'waived');
  CREATE TYPE "public"."enum_school_enrollments_payment_method" AS ENUM('cash', 'check', 'other');
  CREATE TYPE "public"."enum_school_portal_attempts_purpose" AS ENUM('access-request', 'access-redemption', 'registration', 'registration-redemption');
  ALTER TYPE "public"."enum_users_role" ADD VALUE IF NOT EXISTS 'school-manager';
  CREATE TABLE "school_families" (
	"id" serial PRIMARY KEY NOT NULL,
	"parish_family_i_d" varchar NOT NULL,
	"status" "enum_school_families_status" DEFAULT 'active' NOT NULL,
	"address" varchar NOT NULL,
	"emergency_contact_name" varchar NOT NULL,
	"emergency_contact_phone" varchar NOT NULL,
	"father_name" varchar,
	"father_phone" varchar,
	"father_email" varchar,
	"mother_name" varchar,
	"mother_phone" varchar,
	"mother_email" varchar,
	"portal_access_requested_at" timestamp(3) with time zone,
	"profile_verified_at" timestamp(3) with time zone,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "school_students" (
	"id" serial PRIMARY KEY NOT NULL,
	"family_id" integer NOT NULL,
	"sibling_order" numeric NOT NULL,
	"active" boolean DEFAULT true,
	"student_name" varchar NOT NULL,
	"baptismal_name" varchar,
	"date_of_birth" timestamp(3) with time zone NOT NULL,
	"baptism_date" timestamp(3) with time zone,
	"baptism_church" varchar,
	"first_communion" boolean,
	"allergies" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "school_enrollments" (
	"id" serial PRIMARY KEY NOT NULL,
	"reference" varchar NOT NULL,
	"registration_status" "enum_school_enrollments_registration_status" DEFAULT 'new' NOT NULL,
	"school_year" varchar DEFAULT '2026–2027' NOT NULL,
	"family_id" integer NOT NULL,
	"student_id" integer NOT NULL,
	"previous_catechism_class" varchar,
	"requested_catechism_class" varchar,
	"previous_vietnamese_class" varchar,
	"program" "enum_school_enrollments_program" NOT NULL,
	"child_order" "enum_school_enrollments_child_order" NOT NULL,
	"expected_tuition" numeric NOT NULL,
	"affirmation_accepted" boolean DEFAULT false NOT NULL,
	"affirmation_version" varchar DEFAULT '2026-2027-v1' NOT NULL,
	"affirmation_accepted_at" timestamp(3) with time zone NOT NULL,
	"parent_signature_name" varchar NOT NULL,
	"payment_status" "enum_school_enrollments_payment_status" DEFAULT 'unpaid',
	"payment_method" "enum_school_enrollments_payment_method",
	"check_number" varchar,
	"amount_paid" numeric,
	"payment_received_at" timestamp(3) with time zone,
	"certificates_required" boolean,
	"certificates_verified" boolean,
	"staff_notes" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "school_family_access_tokens" (
	"id" serial PRIMARY KEY NOT NULL,
	"family_id" integer NOT NULL,
	"token_hash" varchar NOT NULL,
	"expires_at" timestamp(3) with time zone NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "school_family_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"family_id" integer NOT NULL,
	"token_hash" varchar NOT NULL,
	"expires_at" timestamp(3) with time zone NOT NULL,
	"revoked_at" timestamp(3) with time zone,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "school_portal_attempts" (
	"id" serial PRIMARY KEY NOT NULL,
	"key_hash" varchar NOT NULL,
	"purpose" "enum_school_portal_attempts_purpose" NOT NULL,
	"window_started_at" timestamp(3) with time zone NOT NULL,
	"attempts" numeric DEFAULT 1 NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "school_registration_drafts" (
	"id" serial PRIMARY KEY NOT NULL,
	"token_hash" varchar NOT NULL,
	"parish_family_i_d" varchar NOT NULL,
	"verification_email" varchar NOT NULL,
	"registration_data" jsonb NOT NULL,
	"expires_at" timestamp(3) with time zone NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "school_families_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "school_students_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "school_enrollments_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "school_family_access_tokens_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "school_family_sessions_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "school_portal_attempts_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "school_registration_drafts_id" integer;
  ALTER TABLE "school_students" ADD CONSTRAINT "school_students_family_id_school_families_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."school_families"("id") ON DELETE restrict ON UPDATE no action;
  ALTER TABLE "school_enrollments" ADD CONSTRAINT "school_enrollments_family_id_school_families_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."school_families"("id") ON DELETE restrict ON UPDATE no action;
  ALTER TABLE "school_enrollments" ADD CONSTRAINT "school_enrollments_student_id_school_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."school_students"("id") ON DELETE restrict ON UPDATE no action;
  ALTER TABLE "school_family_access_tokens" ADD CONSTRAINT "school_family_access_tokens_family_id_school_families_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."school_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "school_family_sessions" ADD CONSTRAINT "school_family_sessions_family_id_school_families_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."school_families"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "school_families_parish_family_i_d_idx" ON "school_families" USING btree ("parish_family_i_d");
  CREATE INDEX "school_families_updated_at_idx" ON "school_families" USING btree ("updated_at");
  CREATE INDEX "school_families_created_at_idx" ON "school_families" USING btree ("created_at");
  CREATE INDEX "school_students_family_idx" ON "school_students" USING btree ("family_id");
  CREATE INDEX "school_students_student_name_idx" ON "school_students" USING btree ("student_name");
  CREATE INDEX "school_students_updated_at_idx" ON "school_students" USING btree ("updated_at");
  CREATE INDEX "school_students_created_at_idx" ON "school_students" USING btree ("created_at");
  CREATE UNIQUE INDEX "family_siblingOrder_idx" ON "school_students" USING btree ("family_id","sibling_order");
  CREATE UNIQUE INDEX "school_enrollments_reference_idx" ON "school_enrollments" USING btree ("reference");
  CREATE INDEX "school_enrollments_registration_status_idx" ON "school_enrollments" USING btree ("registration_status");
  CREATE INDEX "school_enrollments_school_year_idx" ON "school_enrollments" USING btree ("school_year");
  CREATE INDEX "school_enrollments_family_idx" ON "school_enrollments" USING btree ("family_id");
  CREATE INDEX "school_enrollments_student_idx" ON "school_enrollments" USING btree ("student_id");
  CREATE INDEX "school_enrollments_updated_at_idx" ON "school_enrollments" USING btree ("updated_at");
  CREATE INDEX "school_enrollments_created_at_idx" ON "school_enrollments" USING btree ("created_at");
  CREATE UNIQUE INDEX "student_schoolYear_idx" ON "school_enrollments" USING btree ("student_id","school_year");
  CREATE UNIQUE INDEX "school_family_access_tokens_family_idx" ON "school_family_access_tokens" USING btree ("family_id");
  CREATE UNIQUE INDEX "school_family_access_tokens_token_hash_idx" ON "school_family_access_tokens" USING btree ("token_hash");
  CREATE INDEX "school_family_access_tokens_expires_at_idx" ON "school_family_access_tokens" USING btree ("expires_at");
  CREATE INDEX "school_family_access_tokens_updated_at_idx" ON "school_family_access_tokens" USING btree ("updated_at");
  CREATE INDEX "school_family_access_tokens_created_at_idx" ON "school_family_access_tokens" USING btree ("created_at");
  CREATE INDEX "school_family_sessions_family_idx" ON "school_family_sessions" USING btree ("family_id");
  CREATE UNIQUE INDEX "school_family_sessions_token_hash_idx" ON "school_family_sessions" USING btree ("token_hash");
  CREATE INDEX "school_family_sessions_expires_at_idx" ON "school_family_sessions" USING btree ("expires_at");
  CREATE INDEX "school_family_sessions_revoked_at_idx" ON "school_family_sessions" USING btree ("revoked_at");
  CREATE INDEX "school_family_sessions_updated_at_idx" ON "school_family_sessions" USING btree ("updated_at");
  CREATE INDEX "school_family_sessions_created_at_idx" ON "school_family_sessions" USING btree ("created_at");
  CREATE UNIQUE INDEX "school_portal_attempts_key_hash_idx" ON "school_portal_attempts" USING btree ("key_hash");
  CREATE INDEX "school_portal_attempts_updated_at_idx" ON "school_portal_attempts" USING btree ("updated_at");
  CREATE INDEX "school_portal_attempts_created_at_idx" ON "school_portal_attempts" USING btree ("created_at");
  CREATE UNIQUE INDEX "school_registration_drafts_token_hash_idx" ON "school_registration_drafts" USING btree ("token_hash");
  CREATE INDEX "school_registration_drafts_parish_family_i_d_idx" ON "school_registration_drafts" USING btree ("parish_family_i_d");
  CREATE INDEX "school_registration_drafts_expires_at_idx" ON "school_registration_drafts" USING btree ("expires_at");
  CREATE INDEX "school_registration_drafts_updated_at_idx" ON "school_registration_drafts" USING btree ("updated_at");
  CREATE INDEX "school_registration_drafts_created_at_idx" ON "school_registration_drafts" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_school_families_fk" FOREIGN KEY ("school_families_id") REFERENCES "public"."school_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_school_students_fk" FOREIGN KEY ("school_students_id") REFERENCES "public"."school_students"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_school_enrollments_fk" FOREIGN KEY ("school_enrollments_id") REFERENCES "public"."school_enrollments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_school_family_access_tokens_fk" FOREIGN KEY ("school_family_access_tokens_id") REFERENCES "public"."school_family_access_tokens"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_school_family_sessions_fk" FOREIGN KEY ("school_family_sessions_id") REFERENCES "public"."school_family_sessions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_school_portal_attempts_fk" FOREIGN KEY ("school_portal_attempts_id") REFERENCES "public"."school_portal_attempts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_school_registration_drafts_fk" FOREIGN KEY ("school_registration_drafts_id") REFERENCES "public"."school_registration_drafts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_school_families_id_idx" ON "payload_locked_documents_rels" USING btree ("school_families_id");
  CREATE INDEX "payload_locked_documents_rels_school_students_id_idx" ON "payload_locked_documents_rels" USING btree ("school_students_id");
  CREATE INDEX "payload_locked_documents_rels_school_enrollments_id_idx" ON "payload_locked_documents_rels" USING btree ("school_enrollments_id");
  CREATE INDEX "payload_locked_documents_rels_school_family_access_token_idx" ON "payload_locked_documents_rels" USING btree ("school_family_access_tokens_id");
  CREATE INDEX "payload_locked_documents_rels_school_family_sessions_id_idx" ON "payload_locked_documents_rels" USING btree ("school_family_sessions_id");
  CREATE INDEX "payload_locked_documents_rels_school_portal_attempts_id_idx" ON "payload_locked_documents_rels" USING btree ("school_portal_attempts_id");
  CREATE INDEX "payload_locked_documents_rels_school_registration_drafts_idx" ON "payload_locked_documents_rels" USING btree ("school_registration_drafts_id");`)
}

// The School Manager enum value is intentionally retained on rollback so existing user records
// are never invalidated by a destructive enum rebuild.
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_school_families_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_school_students_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_school_enrollments_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_school_family_access_tokens_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_school_family_sessions_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_school_portal_attempts_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_school_registration_drafts_fk";
  DROP TABLE "school_enrollments" CASCADE;
  DROP TABLE "school_family_access_tokens" CASCADE;
  DROP TABLE "school_family_sessions" CASCADE;
  DROP TABLE "school_portal_attempts" CASCADE;
  DROP TABLE "school_registration_drafts" CASCADE;
  DROP TABLE "school_students" CASCADE;
  DROP TABLE "school_families" CASCADE;
  DROP INDEX IF EXISTS "payload_locked_documents_rels_school_families_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_school_students_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_school_enrollments_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_school_family_access_token_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_school_family_sessions_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_school_portal_attempts_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_school_registration_drafts_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "school_families_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "school_students_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "school_enrollments_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "school_family_access_tokens_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "school_family_sessions_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "school_portal_attempts_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "school_registration_drafts_id";
  DROP TYPE "public"."enum_school_families_status";
  DROP TYPE "public"."enum_school_enrollments_registration_status";
  DROP TYPE "public"."enum_school_enrollments_program";
  DROP TYPE "public"."enum_school_enrollments_child_order";
  DROP TYPE "public"."enum_school_enrollments_payment_status";
  DROP TYPE "public"."enum_school_enrollments_payment_method";
  DROP TYPE "public"."enum_school_portal_attempts_purpose";`)
}
