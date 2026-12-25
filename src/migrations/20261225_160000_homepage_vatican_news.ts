import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "homepage"
      ADD COLUMN IF NOT EXISTS "vatican_news_enabled" boolean DEFAULT true,
      ADD COLUMN IF NOT EXISTS "vatican_news_eyebrow" varchar DEFAULT 'Vatican News',
      ADD COLUMN IF NOT EXISTS "vatican_news_heading" varchar DEFAULT 'From the Heart of the Church.',
      ADD COLUMN IF NOT EXISTS "vatican_news_description" varchar DEFAULT 'Follow live papal liturgies, daily Vatican dispatches, and brief reflections from Vatican News English.',
      ADD COLUMN IF NOT EXISTS "vatican_news_featured_tab_label" varchar DEFAULT 'Featured',
      ADD COLUMN IF NOT EXISTS "vatican_news_featured_youtube_url" varchar,
      ADD COLUMN IF NOT EXISTS "vatican_news_featured_title" varchar,
      ADD COLUMN IF NOT EXISTS "vatican_news_featured_description" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "homepage"
      DROP COLUMN IF EXISTS "vatican_news_enabled",
      DROP COLUMN IF EXISTS "vatican_news_eyebrow",
      DROP COLUMN IF EXISTS "vatican_news_heading",
      DROP COLUMN IF EXISTS "vatican_news_description",
      DROP COLUMN IF EXISTS "vatican_news_featured_tab_label",
      DROP COLUMN IF EXISTS "vatican_news_featured_youtube_url",
      DROP COLUMN IF EXISTS "vatican_news_featured_title",
      DROP COLUMN IF EXISTS "vatican_news_featured_description";
  `)
}
