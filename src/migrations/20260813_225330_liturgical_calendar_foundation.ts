import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_liturgical_days_season" AS ENUM('advent', 'christmas', 'ordinary-time', 'lent', 'holy-week', 'easter');
  CREATE TYPE "public"."enum_liturgical_days_rank" AS ENUM('sunday', 'solemnity', 'feast', 'memorial', 'optional-memorial', 'weekday');
  CREATE TYPE "public"."enum_liturgical_days_color" AS ENUM('green', 'white', 'red', 'violet', 'rose', 'gold');
  CREATE TYPE "public"."enum_liturgical_days_sunday_cycle" AS ENUM('a', 'b', 'c');
  CREATE TYPE "public"."enum_liturgical_days_weekday_cycle" AS ENUM('i', 'ii');
  CREATE TYPE "public"."enum_liturgical_days_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__liturgical_days_v_version_season" AS ENUM('advent', 'christmas', 'ordinary-time', 'lent', 'holy-week', 'easter');
  CREATE TYPE "public"."enum__liturgical_days_v_version_rank" AS ENUM('sunday', 'solemnity', 'feast', 'memorial', 'optional-memorial', 'weekday');
  CREATE TYPE "public"."enum__liturgical_days_v_version_color" AS ENUM('green', 'white', 'red', 'violet', 'rose', 'gold');
  CREATE TYPE "public"."enum__liturgical_days_v_version_sunday_cycle" AS ENUM('a', 'b', 'c');
  CREATE TYPE "public"."enum__liturgical_days_v_version_weekday_cycle" AS ENUM('i', 'ii');
  CREATE TYPE "public"."enum__liturgical_days_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_parish_events_category" AS ENUM('worship', 'formation', 'ministry', 'community', 'service');
  CREATE TYPE "public"."enum_parish_events_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__parish_events_v_version_category" AS ENUM('worship', 'formation', 'ministry', 'community', 'service');
  CREATE TYPE "public"."enum__parish_events_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "liturgical_days" (
	"id" serial PRIMARY KEY NOT NULL,
	"date" timestamp(3) with time zone,
	"title_vietnamese" varchar,
	"title_english" varchar,
	"season" "enum_liturgical_days_season",
	"rank" "enum_liturgical_days_rank" DEFAULT 'sunday',
	"color" "enum_liturgical_days_color" DEFAULT 'green',
	"sunday_cycle" "enum_liturgical_days_sunday_cycle",
	"weekday_cycle" "enum_liturgical_days_weekday_cycle",
	"readings_u_r_l" varchar DEFAULT 'https://ktcgkpv.org/readings/mass-reading',
	"suggested_songs_u_r_l" varchar,
	"preparation_notes" varchar,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"_status" "enum_liturgical_days_status" DEFAULT 'draft'
  );

  CREATE TABLE "_liturgical_days_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_date" timestamp(3) with time zone,
	"version_title_vietnamese" varchar,
	"version_title_english" varchar,
	"version_season" "enum__liturgical_days_v_version_season",
	"version_rank" "enum__liturgical_days_v_version_rank" DEFAULT 'sunday',
	"version_color" "enum__liturgical_days_v_version_color" DEFAULT 'green',
	"version_sunday_cycle" "enum__liturgical_days_v_version_sunday_cycle",
	"version_weekday_cycle" "enum__liturgical_days_v_version_weekday_cycle",
	"version_readings_u_r_l" varchar DEFAULT 'https://ktcgkpv.org/readings/mass-reading',
	"version_suggested_songs_u_r_l" varchar,
	"version_preparation_notes" varchar,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"version__status" "enum__liturgical_days_v_version_status" DEFAULT 'draft',
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"latest" boolean,
	"autosave" boolean
  );

  CREATE TABLE "parish_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar,
	"summary" varchar,
	"start_at" timestamp(3) with time zone,
	"end_at" timestamp(3) with time zone,
	"all_day" boolean DEFAULT false,
	"category" "enum_parish_events_category" DEFAULT 'community',
	"ministry_name" varchar,
	"location" varchar,
	"related_liturgical_day_id" integer,
	"registration_u_r_l" varchar,
	"contact_email" varchar,
	"image_id" integer,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"_status" "enum_parish_events_status" DEFAULT 'draft'
  );

  CREATE TABLE "_parish_events_v" (
	"id" serial PRIMARY KEY NOT NULL,
	"parent_id" integer,
	"version_title" varchar,
	"version_summary" varchar,
	"version_start_at" timestamp(3) with time zone,
	"version_end_at" timestamp(3) with time zone,
	"version_all_day" boolean DEFAULT false,
	"version_category" "enum__parish_events_v_version_category" DEFAULT 'community',
	"version_ministry_name" varchar,
	"version_location" varchar,
	"version_related_liturgical_day_id" integer,
	"version_registration_u_r_l" varchar,
	"version_contact_email" varchar,
	"version_image_id" integer,
	"version_updated_at" timestamp(3) with time zone,
	"version_created_at" timestamp(3) with time zone,
	"version__status" "enum__parish_events_v_version_status" DEFAULT 'draft',
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"latest" boolean,
	"autosave" boolean
  );

  ALTER TABLE "homepage_visit_mass_times_times" ALTER COLUMN "time" SET NOT NULL;
  ALTER TABLE "homepage_visit_mass_times" ALTER COLUMN "day" SET NOT NULL;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "liturgical_days_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "parish_events_id" integer;
  ALTER TABLE "_liturgical_days_v" ADD CONSTRAINT "_liturgical_days_v_parent_id_liturgical_days_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."liturgical_days"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "parish_events" ADD CONSTRAINT "parish_events_related_liturgical_day_id_liturgical_days_id_fk" FOREIGN KEY ("related_liturgical_day_id") REFERENCES "public"."liturgical_days"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "parish_events" ADD CONSTRAINT "parish_events_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_parish_events_v" ADD CONSTRAINT "_parish_events_v_parent_id_parish_events_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."parish_events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_parish_events_v" ADD CONSTRAINT "_parish_events_v_version_related_liturgical_day_id_liturgical_days_id_fk" FOREIGN KEY ("version_related_liturgical_day_id") REFERENCES "public"."liturgical_days"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_parish_events_v" ADD CONSTRAINT "_parish_events_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "liturgical_days_date_idx" ON "liturgical_days" USING btree ("date");
  CREATE INDEX "liturgical_days_updated_at_idx" ON "liturgical_days" USING btree ("updated_at");
  CREATE INDEX "liturgical_days_created_at_idx" ON "liturgical_days" USING btree ("created_at");
  CREATE INDEX "liturgical_days__status_idx" ON "liturgical_days" USING btree ("_status");
  CREATE INDEX "_liturgical_days_v_parent_idx" ON "_liturgical_days_v" USING btree ("parent_id");
  CREATE INDEX "_liturgical_days_v_version_version_date_idx" ON "_liturgical_days_v" USING btree ("version_date");
  CREATE INDEX "_liturgical_days_v_version_version_updated_at_idx" ON "_liturgical_days_v" USING btree ("version_updated_at");
  CREATE INDEX "_liturgical_days_v_version_version_created_at_idx" ON "_liturgical_days_v" USING btree ("version_created_at");
  CREATE INDEX "_liturgical_days_v_version_version__status_idx" ON "_liturgical_days_v" USING btree ("version__status");
  CREATE INDEX "_liturgical_days_v_created_at_idx" ON "_liturgical_days_v" USING btree ("created_at");
  CREATE INDEX "_liturgical_days_v_updated_at_idx" ON "_liturgical_days_v" USING btree ("updated_at");
  CREATE INDEX "_liturgical_days_v_latest_idx" ON "_liturgical_days_v" USING btree ("latest");
  CREATE INDEX "_liturgical_days_v_autosave_idx" ON "_liturgical_days_v" USING btree ("autosave");
  CREATE INDEX "parish_events_start_at_idx" ON "parish_events" USING btree ("start_at");
  CREATE INDEX "parish_events_related_liturgical_day_idx" ON "parish_events" USING btree ("related_liturgical_day_id");
  CREATE INDEX "parish_events_image_idx" ON "parish_events" USING btree ("image_id");
  CREATE INDEX "parish_events_updated_at_idx" ON "parish_events" USING btree ("updated_at");
  CREATE INDEX "parish_events_created_at_idx" ON "parish_events" USING btree ("created_at");
  CREATE INDEX "parish_events__status_idx" ON "parish_events" USING btree ("_status");
  CREATE INDEX "_parish_events_v_parent_idx" ON "_parish_events_v" USING btree ("parent_id");
  CREATE INDEX "_parish_events_v_version_version_start_at_idx" ON "_parish_events_v" USING btree ("version_start_at");
  CREATE INDEX "_parish_events_v_version_version_related_liturgical_day_idx" ON "_parish_events_v" USING btree ("version_related_liturgical_day_id");
  CREATE INDEX "_parish_events_v_version_version_image_idx" ON "_parish_events_v" USING btree ("version_image_id");
  CREATE INDEX "_parish_events_v_version_version_updated_at_idx" ON "_parish_events_v" USING btree ("version_updated_at");
  CREATE INDEX "_parish_events_v_version_version_created_at_idx" ON "_parish_events_v" USING btree ("version_created_at");
  CREATE INDEX "_parish_events_v_version_version__status_idx" ON "_parish_events_v" USING btree ("version__status");
  CREATE INDEX "_parish_events_v_created_at_idx" ON "_parish_events_v" USING btree ("created_at");
  CREATE INDEX "_parish_events_v_updated_at_idx" ON "_parish_events_v" USING btree ("updated_at");
  CREATE INDEX "_parish_events_v_latest_idx" ON "_parish_events_v" USING btree ("latest");
  CREATE INDEX "_parish_events_v_autosave_idx" ON "_parish_events_v" USING btree ("autosave");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_liturgical_days_fk" FOREIGN KEY ("liturgical_days_id") REFERENCES "public"."liturgical_days"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parish_events_fk" FOREIGN KEY ("parish_events_id") REFERENCES "public"."parish_events"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_liturgical_days_id_idx" ON "payload_locked_documents_rels" USING btree ("liturgical_days_id");
  CREATE INDEX "payload_locked_documents_rels_parish_events_id_idx" ON "payload_locked_documents_rels" USING btree ("parish_events_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "liturgical_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_liturgical_days_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "parish_events" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_parish_events_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "liturgical_days" CASCADE;
  DROP TABLE "_liturgical_days_v" CASCADE;
  DROP TABLE "parish_events" CASCADE;
  DROP TABLE "_parish_events_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_liturgical_days_fk";

  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_parish_events_fk";

  DROP INDEX "payload_locked_documents_rels_liturgical_days_id_idx";
  DROP INDEX "payload_locked_documents_rels_parish_events_id_idx";
  ALTER TABLE "homepage_visit_mass_times_times" ALTER COLUMN "time" DROP NOT NULL;
  ALTER TABLE "homepage_visit_mass_times" ALTER COLUMN "day" DROP NOT NULL;
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "liturgical_days_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "parish_events_id";
  DROP TYPE "public"."enum_liturgical_days_season";
  DROP TYPE "public"."enum_liturgical_days_rank";
  DROP TYPE "public"."enum_liturgical_days_color";
  DROP TYPE "public"."enum_liturgical_days_sunday_cycle";
  DROP TYPE "public"."enum_liturgical_days_weekday_cycle";
  DROP TYPE "public"."enum_liturgical_days_status";
  DROP TYPE "public"."enum__liturgical_days_v_version_season";
  DROP TYPE "public"."enum__liturgical_days_v_version_rank";
  DROP TYPE "public"."enum__liturgical_days_v_version_color";
  DROP TYPE "public"."enum__liturgical_days_v_version_sunday_cycle";
  DROP TYPE "public"."enum__liturgical_days_v_version_weekday_cycle";
  DROP TYPE "public"."enum__liturgical_days_v_version_status";
  DROP TYPE "public"."enum_parish_events_category";
  DROP TYPE "public"."enum_parish_events_status";
  DROP TYPE "public"."enum__parish_events_v_version_category";
  DROP TYPE "public"."enum__parish_events_v_version_status";`)
}
