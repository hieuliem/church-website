import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_ministries_calendar_group" AS ENUM('parish', 'vsl', 'tntt', 'seraphim', 'ave-maria', 'teresa', 'ocia');
  CREATE TYPE "public"."enum_ministries_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__ministries_v_version_calendar_group" AS ENUM('parish', 'vsl', 'tntt', 'seraphim', 'ave-maria', 'teresa', 'ocia');
  CREATE TYPE "public"."enum__ministries_v_version_status" AS ENUM('draft', 'published');
  ALTER TYPE "public"."enum_parish_events_calendar_groups" ADD VALUE 'seraphim' BEFORE 'ocia';
  ALTER TYPE "public"."enum_parish_events_calendar_groups" ADD VALUE 'ave-maria' BEFORE 'ocia';
  ALTER TYPE "public"."enum_parish_events_calendar_groups" ADD VALUE 'teresa' BEFORE 'ocia';
  ALTER TYPE "public"."enum__parish_events_v_version_calendar_groups" ADD VALUE 'seraphim' BEFORE 'ocia';
  ALTER TYPE "public"."enum__parish_events_v_version_calendar_groups" ADD VALUE 'ave-maria' BEFORE 'ocia';
  ALTER TYPE "public"."enum__parish_events_v_version_calendar_groups" ADD VALUE 'teresa' BEFORE 'ocia';
  CREATE TABLE "ministries_leaders" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar
  );
  
  CREATE TABLE "ministries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"hero_image_id" integer,
  	"patron_name" varchar,
  	"introduction" varchar,
  	"mission" varchar,
  	"contact_email" varchar,
  	"contact_phone" varchar,
  	"rehearsal_details" varchar,
  	"join_heading" varchar DEFAULT 'Join or participate',
  	"join_body" varchar,
  	"calendar_group" "enum_ministries_calendar_group",
  	"display_show_calendar" boolean DEFAULT true,
  	"display_show_posts" boolean DEFAULT true,
  	"display_show_galleries" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_ministries_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "ministries_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_ministries_v_version_leaders" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_ministries_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_hero_image_id" integer,
  	"version_patron_name" varchar,
  	"version_introduction" varchar,
  	"version_mission" varchar,
  	"version_contact_email" varchar,
  	"version_contact_phone" varchar,
  	"version_rehearsal_details" varchar,
  	"version_join_heading" varchar DEFAULT 'Join or participate',
  	"version_join_body" varchar,
  	"version_calendar_group" "enum__ministries_v_version_calendar_group",
  	"version_display_show_calendar" boolean DEFAULT true,
  	"version_display_show_posts" boolean DEFAULT true,
  	"version_display_show_galleries" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__ministries_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_ministries_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "posts_rels" ADD COLUMN "ministries_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "ministries_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "ministries_id" integer;
  ALTER TABLE "ministries_leaders" ADD CONSTRAINT "ministries_leaders_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ministries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ministries" ADD CONSTRAINT "ministries_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ministries_rels" ADD CONSTRAINT "ministries_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."ministries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ministries_rels" ADD CONSTRAINT "ministries_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_ministries_v_version_leaders" ADD CONSTRAINT "_ministries_v_version_leaders_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_ministries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_ministries_v" ADD CONSTRAINT "_ministries_v_parent_id_ministries_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."ministries"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_ministries_v" ADD CONSTRAINT "_ministries_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_ministries_v_rels" ADD CONSTRAINT "_ministries_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_ministries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_ministries_v_rels" ADD CONSTRAINT "_ministries_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "ministries_leaders_order_idx" ON "ministries_leaders" USING btree ("_order");
  CREATE INDEX "ministries_leaders_parent_id_idx" ON "ministries_leaders" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ministries_slug_idx" ON "ministries" USING btree ("slug");
  CREATE INDEX "ministries_hero_image_idx" ON "ministries" USING btree ("hero_image_id");
  CREATE INDEX "ministries_updated_at_idx" ON "ministries" USING btree ("updated_at");
  CREATE INDEX "ministries_created_at_idx" ON "ministries" USING btree ("created_at");
  CREATE INDEX "ministries__status_idx" ON "ministries" USING btree ("_status");
  CREATE INDEX "ministries_rels_order_idx" ON "ministries_rels" USING btree ("order");
  CREATE INDEX "ministries_rels_parent_idx" ON "ministries_rels" USING btree ("parent_id");
  CREATE INDEX "ministries_rels_path_idx" ON "ministries_rels" USING btree ("path");
  CREATE INDEX "ministries_rels_media_id_idx" ON "ministries_rels" USING btree ("media_id");
  CREATE INDEX "_ministries_v_version_leaders_order_idx" ON "_ministries_v_version_leaders" USING btree ("_order");
  CREATE INDEX "_ministries_v_version_leaders_parent_id_idx" ON "_ministries_v_version_leaders" USING btree ("_parent_id");
  CREATE INDEX "_ministries_v_parent_idx" ON "_ministries_v" USING btree ("parent_id");
  CREATE INDEX "_ministries_v_version_version_slug_idx" ON "_ministries_v" USING btree ("version_slug");
  CREATE INDEX "_ministries_v_version_version_hero_image_idx" ON "_ministries_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_ministries_v_version_version_updated_at_idx" ON "_ministries_v" USING btree ("version_updated_at");
  CREATE INDEX "_ministries_v_version_version_created_at_idx" ON "_ministries_v" USING btree ("version_created_at");
  CREATE INDEX "_ministries_v_version_version__status_idx" ON "_ministries_v" USING btree ("version__status");
  CREATE INDEX "_ministries_v_created_at_idx" ON "_ministries_v" USING btree ("created_at");
  CREATE INDEX "_ministries_v_updated_at_idx" ON "_ministries_v" USING btree ("updated_at");
  CREATE INDEX "_ministries_v_latest_idx" ON "_ministries_v" USING btree ("latest");
  CREATE INDEX "_ministries_v_autosave_idx" ON "_ministries_v" USING btree ("autosave");
  CREATE INDEX "_ministries_v_rels_order_idx" ON "_ministries_v_rels" USING btree ("order");
  CREATE INDEX "_ministries_v_rels_parent_idx" ON "_ministries_v_rels" USING btree ("parent_id");
  CREATE INDEX "_ministries_v_rels_path_idx" ON "_ministries_v_rels" USING btree ("path");
  CREATE INDEX "_ministries_v_rels_media_id_idx" ON "_ministries_v_rels" USING btree ("media_id");
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_ministries_fk" FOREIGN KEY ("ministries_id") REFERENCES "public"."ministries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_ministries_fk" FOREIGN KEY ("ministries_id") REFERENCES "public"."ministries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_ministries_fk" FOREIGN KEY ("ministries_id") REFERENCES "public"."ministries"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "posts_rels_ministries_id_idx" ON "posts_rels" USING btree ("ministries_id");
  CREATE INDEX "_posts_v_rels_ministries_id_idx" ON "_posts_v_rels" USING btree ("ministries_id");
  CREATE INDEX "payload_locked_documents_rels_ministries_id_idx" ON "payload_locked_documents_rels" USING btree ("ministries_id");

  INSERT INTO "ministries" (
    "title", "slug", "hero_image_id", "introduction", "mission", "calendar_group", "_status"
  ) VALUES
    ('Ca đoàn Seraphim', 'ca-doan-seraphim', (SELECT "id" FROM "media" WHERE lower("alt") = lower('Ca đoàn Seraphim') ORDER BY "id" LIMIT 1), 'Cùng nhau dùng thánh nhạc để phục vụ phụng vụ và nâng đỡ đời sống cầu nguyện của cộng đoàn.', 'Ca đoàn Seraphim quy tụ các ca viên để cầu nguyện, tập hát và phục vụ Thánh lễ trong tinh thần hiệp nhất.', 'seraphim', 'published'),
    ('Ca đoàn Ave Maria', 'ca-doan-ave-maria', (SELECT "id" FROM "media" WHERE lower("alt") = lower('Ca đoàn Ave Maria') ORDER BY "id" LIMIT 1), 'Cùng nhau dùng thánh nhạc để phục vụ phụng vụ và nâng đỡ đời sống cầu nguyện của cộng đoàn.', 'Ca đoàn Ave Maria quy tụ các ca viên để cầu nguyện, tập hát và phục vụ Thánh lễ trong tinh thần hiệp nhất.', 'ave-maria', 'published'),
    ('Ca đoàn Teresa', 'ca-doan-teresa', (SELECT "id" FROM "media" WHERE lower("alt") = lower('Ca đoàn Teresa') ORDER BY "id" LIMIT 1), 'Cùng nhau dùng thánh nhạc để phục vụ phụng vụ và nâng đỡ đời sống cầu nguyện của cộng đoàn.', 'Ca đoàn Teresa quy tụ các ca viên để cầu nguyện, tập hát và phục vụ Thánh lễ trong tinh thần hiệp nhất.', 'teresa', 'published'),
    ('Ca đoàn TNTT', 'ca-doan-tntt', (SELECT "id" FROM "media" WHERE lower("alt") = lower('Ca đoàn TNTT') ORDER BY "id" LIMIT 1), 'Cùng nhau dùng thánh nhạc để phục vụ phụng vụ và đồng hành với đời sống đức tin của giới trẻ.', 'Ca đoàn TNTT quy tụ các ca viên trẻ để cầu nguyện, tập hát và phục vụ Thánh lễ trong tinh thần hiệp nhất.', 'tntt', 'published');`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ministries_leaders" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ministries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ministries_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_ministries_v_version_leaders" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_ministries_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_ministries_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "ministries_leaders" CASCADE;
  DROP TABLE "ministries" CASCADE;
  DROP TABLE "ministries_rels" CASCADE;
  DROP TABLE "_ministries_v_version_leaders" CASCADE;
  DROP TABLE "_ministries_v" CASCADE;
  DROP TABLE "_ministries_v_rels" CASCADE;
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_ministries_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_ministries_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_ministries_fk";
  
  DELETE FROM "parish_events_calendar_groups" WHERE "value" IN ('seraphim', 'ave-maria', 'teresa');
  DELETE FROM "_parish_events_v_version_calendar_groups" WHERE "value" IN ('seraphim', 'ave-maria', 'teresa');
  ALTER TABLE "parish_events_calendar_groups" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_parish_events_calendar_groups";
  CREATE TYPE "public"."enum_parish_events_calendar_groups" AS ENUM('parish', 'vsl', 'tntt', 'ocia');
  ALTER TABLE "parish_events_calendar_groups" ALTER COLUMN "value" SET DATA TYPE "public"."enum_parish_events_calendar_groups" USING "value"::"public"."enum_parish_events_calendar_groups";
  ALTER TABLE "_parish_events_v_version_calendar_groups" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum__parish_events_v_version_calendar_groups";
  CREATE TYPE "public"."enum__parish_events_v_version_calendar_groups" AS ENUM('parish', 'vsl', 'tntt', 'ocia');
  ALTER TABLE "_parish_events_v_version_calendar_groups" ALTER COLUMN "value" SET DATA TYPE "public"."enum__parish_events_v_version_calendar_groups" USING "value"::"public"."enum__parish_events_v_version_calendar_groups";
  DROP INDEX "posts_rels_ministries_id_idx";
  DROP INDEX "_posts_v_rels_ministries_id_idx";
  DROP INDEX "payload_locked_documents_rels_ministries_id_idx";
  ALTER TABLE "posts_rels" DROP COLUMN "ministries_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "ministries_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "ministries_id";
  DROP TYPE "public"."enum_ministries_calendar_group";
  DROP TYPE "public"."enum_ministries_status";
  DROP TYPE "public"."enum__ministries_v_version_calendar_group";
  DROP TYPE "public"."enum__ministries_v_version_status";`)
}
