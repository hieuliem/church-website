import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE "hymn_authors" (
      "id" serial PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL,
      "value" varchar,
      "sort_order" numeric DEFAULT 100 NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    INSERT INTO "hymn_authors" ("label")
    SELECT DISTINCT "author"
    FROM (
      SELECT "author" FROM "hymns" WHERE "author" IS NOT NULL AND btrim("author") <> ''
      UNION
      SELECT "version_author" FROM "_hymns_v" WHERE "version_author" IS NOT NULL AND btrim("version_author") <> ''
    ) AS "authors";

    ALTER TABLE "hymns_rels" ADD COLUMN "hymn_authors_id" integer;
    ALTER TABLE "_hymns_v_rels" ADD COLUMN "hymn_authors_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "hymn_authors_id" integer;

    ALTER TABLE "hymns_rels" ADD CONSTRAINT "hymns_rels_hymn_authors_fk"
      FOREIGN KEY ("hymn_authors_id") REFERENCES "public"."hymn_authors"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "_hymns_v_rels" ADD CONSTRAINT "_hymns_v_rels_hymn_authors_fk"
      FOREIGN KEY ("hymn_authors_id") REFERENCES "public"."hymn_authors"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_hymn_authors_fk"
      FOREIGN KEY ("hymn_authors_id") REFERENCES "public"."hymn_authors"("id") ON DELETE cascade ON UPDATE no action;

    CREATE UNIQUE INDEX "hymn_authors_value_idx" ON "hymn_authors" USING btree ("value");
    CREATE INDEX "hymn_authors_updated_at_idx" ON "hymn_authors" USING btree ("updated_at");
    CREATE INDEX "hymn_authors_created_at_idx" ON "hymn_authors" USING btree ("created_at");
    CREATE INDEX "hymns_rels_hymn_authors_id_idx" ON "hymns_rels" USING btree ("hymn_authors_id");
    CREATE INDEX "_hymns_v_rels_hymn_authors_id_idx" ON "_hymns_v_rels" USING btree ("hymn_authors_id");
    CREATE INDEX "payload_locked_documents_rels_hymn_authors_id_idx"
      ON "payload_locked_documents_rels" USING btree ("hymn_authors_id");

    INSERT INTO "hymns_rels" ("order", "parent_id", "path", "hymn_authors_id")
    SELECT 0, "h"."id", 'author', "a"."id"
    FROM "hymns" AS "h"
    JOIN "hymn_authors" AS "a" ON "h"."author" = "a"."label";
    INSERT INTO "_hymns_v_rels" ("order", "parent_id", "path", "hymn_authors_id")
    SELECT 0, "h"."id", 'version.author', "a"."id"
    FROM "_hymns_v" AS "h"
    JOIN "hymn_authors" AS "a" ON "h"."version_author" = "a"."label";

    ALTER TABLE "hymns" DROP COLUMN "author";
    ALTER TABLE "_hymns_v" DROP COLUMN "version_author";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "hymns" ADD COLUMN "author" varchar;
    ALTER TABLE "_hymns_v" ADD COLUMN "version_author" varchar;

    UPDATE "hymns" AS "h"
    SET "author" = (
      SELECT "a"."label"
      FROM "hymns_rels" AS "r"
      JOIN "hymn_authors" AS "a" ON "a"."id" = "r"."hymn_authors_id"
      WHERE "r"."parent_id" = "h"."id" AND "r"."path" = 'author'
      ORDER BY "r"."order", "r"."id"
      LIMIT 1
    );

    UPDATE "_hymns_v" AS "h"
    SET "version_author" = (
      SELECT "a"."label"
      FROM "_hymns_v_rels" AS "r"
      JOIN "hymn_authors" AS "a" ON "a"."id" = "r"."hymn_authors_id"
      WHERE "r"."parent_id" = "h"."id" AND "r"."path" = 'version.author'
      ORDER BY "r"."order", "r"."id"
      LIMIT 1
    );

    DELETE FROM "hymns_rels" WHERE "path" = 'author';
    DELETE FROM "_hymns_v_rels" WHERE "path" = 'version.author';

    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_hymn_authors_fk";
    ALTER TABLE "hymns_rels" DROP CONSTRAINT "hymns_rels_hymn_authors_fk";
    ALTER TABLE "_hymns_v_rels" DROP CONSTRAINT "_hymns_v_rels_hymn_authors_fk";

    DROP INDEX "_hymns_v_rels_hymn_authors_id_idx";
    DROP INDEX "hymns_rels_hymn_authors_id_idx";
    DROP INDEX "payload_locked_documents_rels_hymn_authors_id_idx";
    DROP INDEX "hymn_authors_value_idx";
    DROP INDEX "hymn_authors_updated_at_idx";
    DROP INDEX "hymn_authors_created_at_idx";

    ALTER TABLE "hymns_rels" DROP COLUMN "hymn_authors_id";
    ALTER TABLE "_hymns_v_rels" DROP COLUMN "hymn_authors_id";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "hymn_authors_id";
    DROP TABLE "hymn_authors";
  `)
}
