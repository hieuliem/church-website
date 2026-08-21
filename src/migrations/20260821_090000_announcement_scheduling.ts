import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "homepage_parish_information_quick_news_items"
      ADD COLUMN "enabled" boolean DEFAULT true,
      ADD COLUMN "deactivate_at" timestamp(3) with time zone;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "homepage_parish_information_quick_news_items"
      DROP COLUMN "enabled",
      DROP COLUMN "deactivate_at";
  `)
}
