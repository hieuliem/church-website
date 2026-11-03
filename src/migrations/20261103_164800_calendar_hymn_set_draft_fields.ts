import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "calendar_hymn_sets"
      ALTER COLUMN "liturgical_day_id" DROP NOT NULL,
      ALTER COLUMN "calendar_group" DROP NOT NULL;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "calendar_hymn_sets"
      ALTER COLUMN "liturgical_day_id" SET NOT NULL,
      ALTER COLUMN "calendar_group" SET NOT NULL;
  `)
}
