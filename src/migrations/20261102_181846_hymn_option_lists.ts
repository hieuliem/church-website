import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "mass_moments" (
    "id" serial PRIMARY KEY NOT NULL,
    "label" varchar NOT NULL,
    "value" varchar,
    "sort_order" numeric DEFAULT 100 NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );

   CREATE TABLE "liturgical_seasons" (
    "id" serial PRIMARY KEY NOT NULL,
    "label" varchar NOT NULL,
    "value" varchar,
    "sort_order" numeric DEFAULT 100 NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );

   INSERT INTO "mass_moments" ("label", "value", "sort_order") VALUES
    ('Nhập lễ · Entrance', 'entrance', 10),
    ('Đáp ca · Responsorial Psalm', 'responsorial-psalm', 20),
    ('Dâng lễ · Offertory', 'offertory', 30),
    ('Hiệp lễ · Communion', 'communion', 40),
    ('Kết lễ · Recessional', 'recessional', 50);

   INSERT INTO "liturgical_seasons" ("label", "value", "sort_order") VALUES
    ('Advent', 'advent', 10),
    ('Christmas', 'christmas', 20),
    ('Ordinary Time', 'ordinary-time', 30),
    ('Lent', 'lent', 40),
    ('Holy Week', 'holy-week', 50),
    ('Easter', 'easter', 60);

   ALTER TABLE "hymns" ADD COLUMN "moment_id" integer;
   ALTER TABLE "hymns" ADD COLUMN "suggested_season_id" integer;
   ALTER TABLE "_hymns_v" ADD COLUMN "version_moment_id" integer;
   ALTER TABLE "_hymns_v" ADD COLUMN "version_suggested_season_id" integer;
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "mass_moments_id" integer;
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "liturgical_seasons_id" integer;

   UPDATE "hymns" AS "h" SET "moment_id" = "m"."id"
   FROM "mass_moments" AS "m"
   WHERE "h"."moment"::text = "m"."value";

   UPDATE "hymns" AS "h" SET "suggested_season_id" = "s"."id"
   FROM "liturgical_seasons" AS "s"
   WHERE "h"."suggested_season"::text = "s"."value";

   UPDATE "_hymns_v" AS "h" SET "version_moment_id" = "m"."id"
   FROM "mass_moments" AS "m"
   WHERE "h"."version_moment"::text = "m"."value";

   UPDATE "_hymns_v" AS "h" SET "version_suggested_season_id" = "s"."id"
   FROM "liturgical_seasons" AS "s"
   WHERE "h"."version_suggested_season"::text = "s"."value";

   CREATE UNIQUE INDEX "mass_moments_value_idx" ON "mass_moments" USING btree ("value");
   CREATE INDEX "mass_moments_updated_at_idx" ON "mass_moments" USING btree ("updated_at");
   CREATE INDEX "mass_moments_created_at_idx" ON "mass_moments" USING btree ("created_at");
   CREATE UNIQUE INDEX "liturgical_seasons_value_idx" ON "liturgical_seasons" USING btree ("value");
   CREATE INDEX "liturgical_seasons_updated_at_idx" ON "liturgical_seasons" USING btree ("updated_at");
   CREATE INDEX "liturgical_seasons_created_at_idx" ON "liturgical_seasons" USING btree ("created_at");

   ALTER TABLE "hymns" ADD CONSTRAINT "hymns_moment_id_mass_moments_id_fk" FOREIGN KEY ("moment_id") REFERENCES "public"."mass_moments"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "hymns" ADD CONSTRAINT "hymns_suggested_season_id_liturgical_seasons_id_fk" FOREIGN KEY ("suggested_season_id") REFERENCES "public"."liturgical_seasons"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "_hymns_v" ADD CONSTRAINT "_hymns_v_version_moment_id_mass_moments_id_fk" FOREIGN KEY ("version_moment_id") REFERENCES "public"."mass_moments"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "_hymns_v" ADD CONSTRAINT "_hymns_v_version_suggested_season_id_liturgical_seasons_id_fk" FOREIGN KEY ("version_suggested_season_id") REFERENCES "public"."liturgical_seasons"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_mass_moments_fk" FOREIGN KEY ("mass_moments_id") REFERENCES "public"."mass_moments"("id") ON DELETE cascade ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_liturgical_seasons_fk" FOREIGN KEY ("liturgical_seasons_id") REFERENCES "public"."liturgical_seasons"("id") ON DELETE cascade ON UPDATE no action;

   CREATE INDEX "hymns_moment_idx" ON "hymns" USING btree ("moment_id");
   CREATE INDEX "hymns_suggested_season_idx" ON "hymns" USING btree ("suggested_season_id");
   CREATE INDEX "_hymns_v_version_version_moment_idx" ON "_hymns_v" USING btree ("version_moment_id");
   CREATE INDEX "_hymns_v_version_version_suggested_season_idx" ON "_hymns_v" USING btree ("version_suggested_season_id");
   CREATE INDEX "payload_locked_documents_rels_mass_moments_id_idx" ON "payload_locked_documents_rels" USING btree ("mass_moments_id");
   CREATE INDEX "payload_locked_documents_rels_liturgical_seasons_id_idx" ON "payload_locked_documents_rels" USING btree ("liturgical_seasons_id");

   ALTER TABLE "hymns" DROP COLUMN "moment";
   ALTER TABLE "hymns" DROP COLUMN "suggested_season";
   ALTER TABLE "_hymns_v" DROP COLUMN "version_moment";
   ALTER TABLE "_hymns_v" DROP COLUMN "version_suggested_season";
   DROP TYPE "public"."enum_hymns_moment";
   DROP TYPE "public"."enum_hymns_suggested_season";
   DROP TYPE "public"."enum__hymns_v_version_moment";
   DROP TYPE "public"."enum__hymns_v_version_suggested_season";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_hymns_moment" AS ENUM('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');
   CREATE TYPE "public"."enum_hymns_suggested_season" AS ENUM('advent', 'christmas', 'ordinary-time', 'lent', 'holy-week', 'easter');
   CREATE TYPE "public"."enum__hymns_v_version_moment" AS ENUM('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');
   CREATE TYPE "public"."enum__hymns_v_version_suggested_season" AS ENUM('advent', 'christmas', 'ordinary-time', 'lent', 'holy-week', 'easter');

   ALTER TABLE "hymns" ADD COLUMN "moment" "enum_hymns_moment";
   ALTER TABLE "hymns" ADD COLUMN "suggested_season" "enum_hymns_suggested_season";
   ALTER TABLE "_hymns_v" ADD COLUMN "version_moment" "enum__hymns_v_version_moment";
   ALTER TABLE "_hymns_v" ADD COLUMN "version_suggested_season" "enum__hymns_v_version_suggested_season";

   UPDATE "hymns" AS "h" SET "moment" = "m"."value"::"enum_hymns_moment"
   FROM "mass_moments" AS "m"
   WHERE "h"."moment_id" = "m"."id"
     AND "m"."value" IN ('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');

   UPDATE "hymns" AS "h" SET "suggested_season" = "s"."value"::"enum_hymns_suggested_season"
   FROM "liturgical_seasons" AS "s"
   WHERE "h"."suggested_season_id" = "s"."id"
     AND "s"."value" IN ('advent', 'christmas', 'ordinary-time', 'lent', 'holy-week', 'easter');

   UPDATE "_hymns_v" AS "h" SET "version_moment" = "m"."value"::"enum__hymns_v_version_moment"
   FROM "mass_moments" AS "m"
   WHERE "h"."version_moment_id" = "m"."id"
     AND "m"."value" IN ('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');

   UPDATE "_hymns_v" AS "h" SET "version_suggested_season" = "s"."value"::"enum__hymns_v_version_suggested_season"
   FROM "liturgical_seasons" AS "s"
   WHERE "h"."version_suggested_season_id" = "s"."id"
     AND "s"."value" IN ('advent', 'christmas', 'ordinary-time', 'lent', 'holy-week', 'easter');

   ALTER TABLE "hymns" DROP CONSTRAINT "hymns_moment_id_mass_moments_id_fk";
   ALTER TABLE "hymns" DROP CONSTRAINT "hymns_suggested_season_id_liturgical_seasons_id_fk";
   ALTER TABLE "_hymns_v" DROP CONSTRAINT "_hymns_v_version_moment_id_mass_moments_id_fk";
   ALTER TABLE "_hymns_v" DROP CONSTRAINT "_hymns_v_version_suggested_season_id_liturgical_seasons_id_fk";
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_mass_moments_fk";
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_liturgical_seasons_fk";

   DROP INDEX "hymns_moment_idx";
   DROP INDEX "hymns_suggested_season_idx";
   DROP INDEX "_hymns_v_version_version_moment_idx";
   DROP INDEX "_hymns_v_version_version_suggested_season_idx";
   DROP INDEX "payload_locked_documents_rels_mass_moments_id_idx";
   DROP INDEX "payload_locked_documents_rels_liturgical_seasons_id_idx";
   ALTER TABLE "hymns" DROP COLUMN "moment_id";
   ALTER TABLE "hymns" DROP COLUMN "suggested_season_id";
   ALTER TABLE "_hymns_v" DROP COLUMN "version_moment_id";
   ALTER TABLE "_hymns_v" DROP COLUMN "version_suggested_season_id";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "mass_moments_id";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "liturgical_seasons_id";
   DROP TABLE "mass_moments" CASCADE;
   DROP TABLE "liturgical_seasons" CASCADE;`)
}
