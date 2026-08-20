import { type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "liturgical_days"
    SET "date" = "date" + INTERVAL '12 hours'
    WHERE "date" IS NOT NULL
      AND ("date" AT TIME ZONE 'UTC')::time = TIME '00:00:00';

    UPDATE "_liturgical_days_v"
    SET "version_date" = "version_date" + INTERVAL '12 hours'
    WHERE "version_date" IS NOT NULL
      AND ("version_date" AT TIME ZONE 'UTC')::time = TIME '00:00:00';
  `)
}

// Noon UTC is the permanent date-only storage convention. Reverting it would
// restore the previous-day Admin display and could alter records created later.
export async function down(): Promise<void> {}
