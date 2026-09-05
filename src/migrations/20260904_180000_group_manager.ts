import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_users_role" ADD VALUE IF NOT EXISTS 'group-manager' BEFORE 'school-manager';
    CREATE TYPE "public"."enum_users_managed_calendar_group" AS ENUM(
      'parish', 'vsl', 'tntt', 'seraphim', 'ave-maria', 'teresa', 'ocia'
    );
    ALTER TABLE "users"
      ADD COLUMN "managed_calendar_group" "enum_users_managed_calendar_group";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "users" SET "role" = 'contributor' WHERE "role" = 'group-manager';
    ALTER TABLE "users" DROP COLUMN "managed_calendar_group";
    DROP TYPE "public"."enum_users_managed_calendar_group";
    ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE text;
    DROP TYPE "public"."enum_users_role";
    CREATE TYPE "public"."enum_users_role" AS ENUM(
      'administrator', 'editor', 'calendar-manager', 'calendar-contributor',
      'contributor', 'school-manager', 'school-teacher'
    );
    ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE "enum_users_role"
      USING "role"::"enum_users_role";
  `)
}
