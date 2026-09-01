import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_reading_references_cycle" AS ENUM('year-a', 'year-b', 'year-c', 'year-I', 'year-II', 'proper');
  CREATE TYPE "public"."enum_reading_references_source_name" AS ENUM('ktcgkpv', 'mtghn');
  CREATE TABLE "reading_references_reading1" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "citation" varchar NOT NULL
  );

  CREATE TABLE "reading_references_psalm" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "citation" varchar NOT NULL
  );

  CREATE TABLE "reading_references_reading2" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "citation" varchar NOT NULL
  );

  CREATE TABLE "reading_references_gospel" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "citation" varchar NOT NULL
  );

  CREATE TABLE "reading_references" (
    "id" serial PRIMARY KEY NOT NULL,
    "identity_key" varchar NOT NULL,
    "celebration_key" varchar NOT NULL,
    "cycle" "enum_reading_references_cycle" NOT NULL,
    "title_vietnamese" varchar NOT NULL,
    "source_name" "enum_reading_references_source_name" NOT NULL,
    "source_u_r_l" varchar NOT NULL,
    "alternate_source_u_r_l" varchar,
    "captured_at" timestamp(3) with time zone NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "reading_references_id" integer;
  ALTER TABLE "reading_references_reading1" ADD CONSTRAINT "reading_references_reading1_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reading_references"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reading_references_psalm" ADD CONSTRAINT "reading_references_psalm_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reading_references"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reading_references_reading2" ADD CONSTRAINT "reading_references_reading2_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reading_references"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reading_references_gospel" ADD CONSTRAINT "reading_references_gospel_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reading_references"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "reading_references_reading1_order_idx" ON "reading_references_reading1" USING btree ("_order");
  CREATE INDEX "reading_references_reading1_parent_id_idx" ON "reading_references_reading1" USING btree ("_parent_id");
  CREATE INDEX "reading_references_psalm_order_idx" ON "reading_references_psalm" USING btree ("_order");
  CREATE INDEX "reading_references_psalm_parent_id_idx" ON "reading_references_psalm" USING btree ("_parent_id");
  CREATE INDEX "reading_references_reading2_order_idx" ON "reading_references_reading2" USING btree ("_order");
  CREATE INDEX "reading_references_reading2_parent_id_idx" ON "reading_references_reading2" USING btree ("_parent_id");
  CREATE INDEX "reading_references_gospel_order_idx" ON "reading_references_gospel" USING btree ("_order");
  CREATE INDEX "reading_references_gospel_parent_id_idx" ON "reading_references_gospel" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "reading_references_identity_key_idx" ON "reading_references" USING btree ("identity_key");
  CREATE INDEX "reading_references_celebration_key_idx" ON "reading_references" USING btree ("celebration_key");
  CREATE INDEX "reading_references_cycle_idx" ON "reading_references" USING btree ("cycle");
  CREATE INDEX "reading_references_updated_at_idx" ON "reading_references" USING btree ("updated_at");
  CREATE INDEX "reading_references_created_at_idx" ON "reading_references" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reading_references_fk" FOREIGN KEY ("reading_references_id") REFERENCES "public"."reading_references"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_reading_references_id_idx" ON "payload_locked_documents_rels" USING btree ("reading_references_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "reading_references_reading1" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "reading_references_psalm" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "reading_references_reading2" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "reading_references_gospel" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "reading_references" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "reading_references_reading1" CASCADE;
  DROP TABLE "reading_references_psalm" CASCADE;
  DROP TABLE "reading_references_reading2" CASCADE;
  DROP TABLE "reading_references_gospel" CASCADE;
  DROP TABLE "reading_references" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_reading_references_fk";

  DROP INDEX "payload_locked_documents_rels_reading_references_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "reading_references_id";
  DROP TYPE "public"."enum_reading_references_cycle";
  DROP TYPE "public"."enum_reading_references_source_name";`)
}
