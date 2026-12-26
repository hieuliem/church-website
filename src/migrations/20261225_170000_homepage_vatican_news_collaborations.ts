import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "homepage"
      ADD COLUMN IF NOT EXISTS "vatican_news_collaborations_youtube_playlist" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "homepage"
      DROP COLUMN IF EXISTS "vatican_news_collaborations_youtube_playlist";
  `)
}
