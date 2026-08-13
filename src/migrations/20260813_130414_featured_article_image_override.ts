import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage" ADD COLUMN "featured_article_image_id" integer;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_featured_article_image_id_media_id_fk" FOREIGN KEY ("featured_article_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "homepage_featured_article_featured_article_image_idx" ON "homepage" USING btree ("featured_article_image_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage" DROP CONSTRAINT "homepage_featured_article_image_id_media_id_fk";

  DROP INDEX "homepage_featured_article_featured_article_image_idx";
  ALTER TABLE "homepage" DROP COLUMN "featured_article_image_id";`)
}
