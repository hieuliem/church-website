import { type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_users_role"
      ADD VALUE IF NOT EXISTS 'calendar-contributor' BEFORE 'contributor';
  `)
}

// Removing an enum value can invalidate user records, so this is intentionally retained.
export async function down(): Promise<void> {}
