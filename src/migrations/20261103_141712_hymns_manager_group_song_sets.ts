import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_users_role" ADD VALUE IF NOT EXISTS 'hymns-manager' BEFORE 'school-manager';

    CREATE TYPE "public"."enum_calendar_hymn_sets_calendar_group" AS ENUM(
      'parish', 'vsl', 'tntt', 'seraphim', 'ave-maria', 'teresa', 'ocia'
    );
    CREATE TYPE "public"."enum_calendar_hymn_sets_status" AS ENUM('draft', 'published');
    CREATE TYPE "public"."enum__calendar_hymn_sets_v_version_calendar_group" AS ENUM(
      'parish', 'vsl', 'tntt', 'seraphim', 'ave-maria', 'teresa', 'ocia'
    );
    CREATE TYPE "public"."enum__calendar_hymn_sets_v_version_status" AS ENUM('draft', 'published');

    CREATE TABLE "calendar_hymn_sets" (
      "id" serial PRIMARY KEY NOT NULL,
      "liturgical_day_id" integer NOT NULL,
      "calendar_group" "enum_calendar_hymn_sets_calendar_group" NOT NULL,
      "calendar_day_key" varchar,
      "songbook_p_d_f_u_r_l" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "_status" "enum_calendar_hymn_sets_status" DEFAULT 'draft'
    );

    CREATE TABLE "_calendar_hymn_sets_v" (
      "id" serial PRIMARY KEY NOT NULL,
      "parent_id" integer,
      "version_liturgical_day_id" integer,
      "version_calendar_group" "enum__calendar_hymn_sets_v_version_calendar_group",
      "version_calendar_day_key" varchar,
      "version_songbook_p_d_f_u_r_l" varchar,
      "version_updated_at" timestamp(3) with time zone,
      "version_created_at" timestamp(3) with time zone,
      "version__status" "enum__calendar_hymn_sets_v_version_status" DEFAULT 'draft',
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "latest" boolean,
      "autosave" boolean
    );

    CREATE TABLE "calendar_hymn_sets_song_set" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "moment_id" integer,
      "hymn_id" integer
    );

    CREATE TABLE "_calendar_hymn_sets_v_version_song_set" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" serial PRIMARY KEY NOT NULL,
      "moment_id" integer,
      "hymn_id" integer,
      "_uuid" varchar
    );

    ALTER TABLE "calendar_hymn_sets"
      ADD CONSTRAINT "calendar_hymn_sets_liturgical_day_id_liturgical_days_id_fk"
      FOREIGN KEY ("liturgical_day_id") REFERENCES "public"."liturgical_days"("id")
      ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "_calendar_hymn_sets_v"
      ADD CONSTRAINT "_calendar_hymn_sets_v_parent_id_calendar_hymn_sets_id_fk"
      FOREIGN KEY ("parent_id") REFERENCES "public"."calendar_hymn_sets"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_calendar_hymn_sets_v"
      ADD CONSTRAINT "_calendar_hymn_sets_v_version_liturgical_day_id_liturgical_days_id_fk"
      FOREIGN KEY ("version_liturgical_day_id") REFERENCES "public"."liturgical_days"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "calendar_hymn_sets_song_set"
      ADD CONSTRAINT "calendar_hymn_sets_song_set_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."calendar_hymn_sets"("id")
      ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "calendar_hymn_sets_song_set"
      ADD CONSTRAINT "calendar_hymn_sets_song_set_moment_id_mass_moments_id_fk"
      FOREIGN KEY ("moment_id") REFERENCES "public"."mass_moments"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "calendar_hymn_sets_song_set"
      ADD CONSTRAINT "calendar_hymn_sets_song_set_hymn_id_hymns_id_fk"
      FOREIGN KEY ("hymn_id") REFERENCES "public"."hymns"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_calendar_hymn_sets_v_version_song_set"
      ADD CONSTRAINT "_calendar_hymn_sets_v_version_song_set_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."_calendar_hymn_sets_v"("id")
      ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "_calendar_hymn_sets_v_version_song_set"
      ADD CONSTRAINT "_calendar_hymn_sets_v_version_song_set_moment_id_mass_moments_id_fk"
      FOREIGN KEY ("moment_id") REFERENCES "public"."mass_moments"("id")
      ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_calendar_hymn_sets_v_version_song_set"
      ADD CONSTRAINT "_calendar_hymn_sets_v_version_song_set_hymn_id_hymns_id_fk"
      FOREIGN KEY ("hymn_id") REFERENCES "public"."hymns"("id")
      ON DELETE set null ON UPDATE no action;

    CREATE UNIQUE INDEX "calendar_hymn_sets_calendar_day_key_idx"
      ON "calendar_hymn_sets" USING btree ("calendar_day_key");
    CREATE INDEX "calendar_hymn_sets_liturgical_day_idx"
      ON "calendar_hymn_sets" USING btree ("liturgical_day_id");
    CREATE INDEX "calendar_hymn_sets_calendar_group_idx"
      ON "calendar_hymn_sets" USING btree ("calendar_group");
    CREATE INDEX "calendar_hymn_sets_updated_at_idx"
      ON "calendar_hymn_sets" USING btree ("updated_at");
    CREATE INDEX "calendar_hymn_sets_created_at_idx"
      ON "calendar_hymn_sets" USING btree ("created_at");
    CREATE INDEX "calendar_hymn_sets__status_idx"
      ON "calendar_hymn_sets" USING btree ("_status");
    CREATE INDEX "_calendar_hymn_sets_v_parent_idx"
      ON "_calendar_hymn_sets_v" USING btree ("parent_id");
    CREATE INDEX "_calendar_hymn_sets_v_version_version_liturgical_day_idx"
      ON "_calendar_hymn_sets_v" USING btree ("version_liturgical_day_id");
    CREATE INDEX "_calendar_hymn_sets_v_version_version_updated_at_idx"
      ON "_calendar_hymn_sets_v" USING btree ("version_updated_at");
    CREATE INDEX "_calendar_hymn_sets_v_version_version_created_at_idx"
      ON "_calendar_hymn_sets_v" USING btree ("version_created_at");
    CREATE INDEX "_calendar_hymn_sets_v_version_version__status_idx"
      ON "_calendar_hymn_sets_v" USING btree ("version__status");
    CREATE INDEX "_calendar_hymn_sets_v_created_at_idx"
      ON "_calendar_hymn_sets_v" USING btree ("created_at");
    CREATE INDEX "_calendar_hymn_sets_v_updated_at_idx"
      ON "_calendar_hymn_sets_v" USING btree ("updated_at");
    CREATE INDEX "_calendar_hymn_sets_v_latest_idx"
      ON "_calendar_hymn_sets_v" USING btree ("latest");
    CREATE INDEX "_calendar_hymn_sets_v_autosave_idx"
      ON "_calendar_hymn_sets_v" USING btree ("autosave");
    CREATE INDEX "calendar_hymn_sets_song_set_order_idx"
      ON "calendar_hymn_sets_song_set" USING btree ("_order");
    CREATE INDEX "calendar_hymn_sets_song_set_parent_id_idx"
      ON "calendar_hymn_sets_song_set" USING btree ("_parent_id");
    CREATE INDEX "calendar_hymn_sets_song_set_moment_idx"
      ON "calendar_hymn_sets_song_set" USING btree ("moment_id");
    CREATE INDEX "calendar_hymn_sets_song_set_hymn_idx"
      ON "calendar_hymn_sets_song_set" USING btree ("hymn_id");
    CREATE INDEX "_calendar_hymn_sets_v_version_song_set_order_idx"
      ON "_calendar_hymn_sets_v_version_song_set" USING btree ("_order");
    CREATE INDEX "_calendar_hymn_sets_v_version_song_set_parent_id_idx"
      ON "_calendar_hymn_sets_v_version_song_set" USING btree ("_parent_id");
    CREATE INDEX "_calendar_hymn_sets_v_version_song_set_moment_idx"
      ON "_calendar_hymn_sets_v_version_song_set" USING btree ("moment_id");
    CREATE INDEX "_calendar_hymn_sets_v_version_song_set_hymn_idx"
      ON "_calendar_hymn_sets_v_version_song_set" USING btree ("hymn_id");

    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "calendar_hymn_sets_id" integer;
    CREATE INDEX "payload_locked_documents_rels_calendar_hymn_sets_id_idx"
      ON "payload_locked_documents_rels" USING btree ("calendar_hymn_sets_id");
    ALTER TABLE "payload_locked_documents_rels"
      ADD CONSTRAINT "payload_locked_documents_rels_calendar_hymn_sets_fk"
      FOREIGN KEY ("calendar_hymn_sets_id") REFERENCES "public"."calendar_hymn_sets"("id")
      ON DELETE cascade ON UPDATE no action;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "users" SET "role" = 'contributor' WHERE "role" = 'hymns-manager';
    ALTER TABLE "payload_locked_documents_rels"
      DROP CONSTRAINT "payload_locked_documents_rels_calendar_hymn_sets_fk";
    DROP INDEX "payload_locked_documents_rels_calendar_hymn_sets_id_idx";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "calendar_hymn_sets_id";
    DROP TABLE "_calendar_hymn_sets_v_version_song_set" CASCADE;
    DROP TABLE "calendar_hymn_sets_song_set" CASCADE;
    DROP TABLE "_calendar_hymn_sets_v" CASCADE;
    DROP TABLE "calendar_hymn_sets" CASCADE;
    DROP TYPE "public"."enum__calendar_hymn_sets_v_version_status";
    DROP TYPE "public"."enum__calendar_hymn_sets_v_version_calendar_group";
    DROP TYPE "public"."enum_calendar_hymn_sets_status";
    DROP TYPE "public"."enum_calendar_hymn_sets_calendar_group";
  `)
}
