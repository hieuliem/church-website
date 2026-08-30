import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage" ADD COLUMN "formation_carousel_moral_theology_youtube_playlist" varchar;
  ALTER TABLE "homepage" ADD COLUMN "formation_carousel_wisdom_books_youtube_playlist" varchar;
  ALTER TABLE "homepage" ADD COLUMN "formation_carousel_johannine_youtube_playlist" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage" DROP COLUMN "formation_carousel_moral_theology_youtube_playlist";
  ALTER TABLE "homepage" DROP COLUMN "formation_carousel_wisdom_books_youtube_playlist";
  ALTER TABLE "homepage" DROP COLUMN "formation_carousel_johannine_youtube_playlist";`)
}
