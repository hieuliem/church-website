import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_reading_references_source_name"
      ADD VALUE IF NOT EXISTS 'i-catholic';
  `)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // PostgreSQL enums do not support dropping individual values safely in-place.
}
