import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_school_staff_ministry_role" AS ENUM('teacher', 'assistant', 'teacher-assistant');
  CREATE TYPE "public"."enum_school_classes_program" AS ENUM('catechism', 'vietnamese');
  CREATE TABLE "school_staff" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"display_name" varchar NOT NULL,
  	"ministry_role" "enum_school_staff_ministry_role" DEFAULT 'teacher' NOT NULL,
  	"active" boolean DEFAULT true,
  	"email" varchar,
  	"phone" varchar,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "school_classes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"class_name" varchar NOT NULL,
  	"program" "enum_school_classes_program" NOT NULL,
  	"level" varchar,
  	"school_year" varchar DEFAULT '2026–2027' NOT NULL,
  	"active" boolean DEFAULT true,
  	"room" varchar,
  	"meeting_time" varchar,
  	"lead_teacher_id" integer,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "school_classes_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"school_staff_id" integer
  );
  
  ALTER TABLE "school_enrollments" ADD COLUMN "catechism_class_id" integer;
  ALTER TABLE "school_enrollments" ADD COLUMN "vietnamese_class_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "school_staff_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "school_classes_id" integer;
  ALTER TABLE "school_classes" ADD CONSTRAINT "school_classes_lead_teacher_id_school_staff_id_fk" FOREIGN KEY ("lead_teacher_id") REFERENCES "public"."school_staff"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "school_classes_rels" ADD CONSTRAINT "school_classes_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."school_classes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "school_classes_rels" ADD CONSTRAINT "school_classes_rels_school_staff_fk" FOREIGN KEY ("school_staff_id") REFERENCES "public"."school_staff"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "school_staff_display_name_idx" ON "school_staff" USING btree ("display_name");
  CREATE INDEX "school_staff_updated_at_idx" ON "school_staff" USING btree ("updated_at");
  CREATE INDEX "school_staff_created_at_idx" ON "school_staff" USING btree ("created_at");
  CREATE INDEX "school_classes_class_name_idx" ON "school_classes" USING btree ("class_name");
  CREATE INDEX "school_classes_school_year_idx" ON "school_classes" USING btree ("school_year");
  CREATE INDEX "school_classes_lead_teacher_idx" ON "school_classes" USING btree ("lead_teacher_id");
  CREATE INDEX "school_classes_updated_at_idx" ON "school_classes" USING btree ("updated_at");
  CREATE INDEX "school_classes_created_at_idx" ON "school_classes" USING btree ("created_at");
  CREATE UNIQUE INDEX "schoolYear_program_className_idx" ON "school_classes" USING btree ("school_year","program","class_name");
  CREATE INDEX "school_classes_rels_order_idx" ON "school_classes_rels" USING btree ("order");
  CREATE INDEX "school_classes_rels_parent_idx" ON "school_classes_rels" USING btree ("parent_id");
  CREATE INDEX "school_classes_rels_path_idx" ON "school_classes_rels" USING btree ("path");
  CREATE INDEX "school_classes_rels_school_staff_id_idx" ON "school_classes_rels" USING btree ("school_staff_id");
  ALTER TABLE "school_enrollments" ADD CONSTRAINT "school_enrollments_catechism_class_id_school_classes_id_fk" FOREIGN KEY ("catechism_class_id") REFERENCES "public"."school_classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "school_enrollments" ADD CONSTRAINT "school_enrollments_vietnamese_class_id_school_classes_id_fk" FOREIGN KEY ("vietnamese_class_id") REFERENCES "public"."school_classes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_school_staff_fk" FOREIGN KEY ("school_staff_id") REFERENCES "public"."school_staff"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_school_classes_fk" FOREIGN KEY ("school_classes_id") REFERENCES "public"."school_classes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "school_enrollments_catechism_class_idx" ON "school_enrollments" USING btree ("catechism_class_id");
  CREATE INDEX "school_enrollments_vietnamese_class_idx" ON "school_enrollments" USING btree ("vietnamese_class_id");
  CREATE INDEX "payload_locked_documents_rels_school_staff_id_idx" ON "payload_locked_documents_rels" USING btree ("school_staff_id");
  CREATE INDEX "payload_locked_documents_rels_school_classes_id_idx" ON "payload_locked_documents_rels" USING btree ("school_classes_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "school_enrollments" DROP CONSTRAINT "school_enrollments_catechism_class_id_school_classes_id_fk";
  
  ALTER TABLE "school_enrollments" DROP CONSTRAINT "school_enrollments_vietnamese_class_id_school_classes_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_school_staff_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_school_classes_fk";
  
  DROP INDEX "school_enrollments_catechism_class_idx";
  DROP INDEX "school_enrollments_vietnamese_class_idx";
  DROP INDEX "payload_locked_documents_rels_school_staff_id_idx";
  DROP INDEX "payload_locked_documents_rels_school_classes_id_idx";
  ALTER TABLE "school_enrollments" DROP COLUMN "catechism_class_id";
  ALTER TABLE "school_enrollments" DROP COLUMN "vietnamese_class_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "school_staff_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "school_classes_id";
  ALTER TABLE "school_staff" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "school_classes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "school_classes_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "school_classes_rels" CASCADE;
  DROP TABLE "school_classes" CASCADE;
  DROP TABLE "school_staff" CASCADE;
  DROP TYPE "public"."enum_school_staff_ministry_role";
  DROP TYPE "public"."enum_school_classes_program";`)
}
