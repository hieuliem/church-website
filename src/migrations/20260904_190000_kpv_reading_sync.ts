import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_reading_references_source_name"
      ADD VALUE IF NOT EXISTS 'kpv' BEFORE 'ktcgkpv';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "reading_references" SET "source_name" = 'ktcgkpv' WHERE "source_name" = 'kpv';
    ALTER TABLE "reading_references" ALTER COLUMN "source_name" SET DATA TYPE text;
    DROP TYPE "public"."enum_reading_references_source_name";
    CREATE TYPE "public"."enum_reading_references_source_name" AS ENUM('ktcgkpv', 'mtghn');
    ALTER TABLE "reading_references" ALTER COLUMN "source_name"
      SET DATA TYPE "enum_reading_references_source_name"
      USING "source_name"::"enum_reading_references_source_name";
  `)
}
