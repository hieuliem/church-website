import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_hymns_moment" AS ENUM('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');
    CREATE TYPE "public"."enum_hymns_suggested_season" AS ENUM('advent', 'christmas', 'ordinary-time', 'lent', 'holy-week', 'easter');
    CREATE TYPE "public"."enum_hymns_status" AS ENUM('draft', 'published');
    CREATE TYPE "public"."enum__hymns_v_version_moment" AS ENUM('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');
    CREATE TYPE "public"."enum__hymns_v_version_suggested_season" AS ENUM('advent', 'christmas', 'ordinary-time', 'lent', 'holy-week', 'easter');
    CREATE TYPE "public"."enum__hymns_v_version_status" AS ENUM('draft', 'published');

    CREATE TABLE "hymns" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar,
      "first_brief_verse" varchar,
      "moment" "enum_hymns_moment",
      "suggested_season" "enum_hymns_suggested_season",
      "pdf_id" integer,
      "mp3url" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "_status" "enum_hymns_status" DEFAULT 'draft'
    );

    CREATE TABLE "_hymns_v" (
      "id" serial PRIMARY KEY NOT NULL,
      "parent_id" integer,
      "version_title" varchar,
      "version_first_brief_verse" varchar,
      "version_moment" "enum__hymns_v_version_moment",
      "version_suggested_season" "enum__hymns_v_version_suggested_season",
      "version_pdf_id" integer,
      "version_mp3url" varchar,
      "version_updated_at" timestamp(3) with time zone,
      "version_created_at" timestamp(3) with time zone,
      "version__status" "enum__hymns_v_version_status" DEFAULT 'draft',
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "latest" boolean,
      "autosave" boolean
    );

    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "hymns_id" integer;
    ALTER TABLE "hymns" ADD CONSTRAINT "hymns_pdf_id_media_id_fk" FOREIGN KEY ("pdf_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_hymns_v" ADD CONSTRAINT "_hymns_v_parent_id_hymns_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."hymns"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_hymns_v" ADD CONSTRAINT "_hymns_v_version_pdf_id_media_id_fk" FOREIGN KEY ("version_pdf_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;

    CREATE INDEX "hymns_pdf_idx" ON "hymns" USING btree ("pdf_id");
    CREATE INDEX "hymns_updated_at_idx" ON "hymns" USING btree ("updated_at");
    CREATE INDEX "hymns_created_at_idx" ON "hymns" USING btree ("created_at");
    CREATE INDEX "hymns__status_idx" ON "hymns" USING btree ("_status");
    CREATE INDEX "_hymns_v_parent_idx" ON "_hymns_v" USING btree ("parent_id");
    CREATE INDEX "_hymns_v_version_version_pdf_idx" ON "_hymns_v" USING btree ("version_pdf_id");
    CREATE INDEX "_hymns_v_version_version_updated_at_idx" ON "_hymns_v" USING btree ("version_updated_at");
    CREATE INDEX "_hymns_v_version_version_created_at_idx" ON "_hymns_v" USING btree ("version_created_at");
    CREATE INDEX "_hymns_v_version_version__status_idx" ON "_hymns_v" USING btree ("version__status");
    CREATE INDEX "_hymns_v_created_at_idx" ON "_hymns_v" USING btree ("created_at");
    CREATE INDEX "_hymns_v_updated_at_idx" ON "_hymns_v" USING btree ("updated_at");
    CREATE INDEX "_hymns_v_latest_idx" ON "_hymns_v" USING btree ("latest");
    CREATE INDEX "_hymns_v_autosave_idx" ON "_hymns_v" USING btree ("autosave");

    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_hymns_fk" FOREIGN KEY ("hymns_id") REFERENCES "public"."hymns"("id") ON DELETE cascade ON UPDATE no action;
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_hymns_id_idx" ON "payload_locked_documents_rels" USING btree ("hymns_id");
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_hymns_v" DROP CONSTRAINT "_hymns_v_version_pdf_id_media_id_fk";
    ALTER TABLE "_hymns_v" DROP CONSTRAINT "_hymns_v_parent_id_hymns_id_fk";
    ALTER TABLE "hymns" DROP CONSTRAINT "hymns_pdf_id_media_id_fk";
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_hymns_fk";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "hymns_id";
    DROP TABLE "_hymns_v";
    DROP TABLE "hymns";
    DROP TYPE "public"."enum__hymns_v_version_status";
    DROP TYPE "public"."enum__hymns_v_version_suggested_season";
    DROP TYPE "public"."enum__hymns_v_version_moment";
    DROP TYPE "public"."enum__hymns_status";
    DROP TYPE "public"."enum_hymns_suggested_season";
    DROP TYPE "public"."enum_hymns_moment";
  `)
}
