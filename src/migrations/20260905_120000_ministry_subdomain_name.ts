import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "ministries" ADD COLUMN "subdomain_name" varchar;
    ALTER TABLE "_ministries_v" ADD COLUMN "version_subdomain_name" varchar;
    CREATE UNIQUE INDEX "ministries_subdomain_name_idx" ON "ministries" ("subdomain_name");
    CREATE INDEX "_ministries_v_version_subdomain_name_idx" ON "_ministries_v" ("version_subdomain_name");

    -- VSL previously used a media-folder page and may not have a CMS identity yet.
    INSERT INTO "ministries" ("title", "slug", "introduction", "calendar_group", "_status")
    SELECT 'Trường Thánh Vinh Sơn Liêm', 'truong-thanh-vinh-son-liem',
      'Trường Thánh Vinh Sơn Liêm', 'vsl', 'published'
    WHERE NOT EXISTS (
      SELECT 1 FROM "ministries" WHERE "slug" = 'truong-thanh-vinh-son-liem'
    );

    UPDATE "ministries" SET "subdomain_name" = CASE "slug"
      WHEN 'ca-doan-seraphim' THEN 'seraphim'
      WHEN 'truong-thanh-vinh-son-liem' THEN 'vsl'
    END
    WHERE "slug" IN ('ca-doan-seraphim', 'truong-thanh-vinh-son-liem');

    UPDATE "_ministries_v" SET "version_subdomain_name" = CASE "version_slug"
      WHEN 'ca-doan-seraphim' THEN 'seraphim'
      WHEN 'truong-thanh-vinh-son-liem' THEN 'vsl'
    END
    WHERE "version_slug" IN ('ca-doan-seraphim', 'truong-thanh-vinh-son-liem');
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX "ministries_subdomain_name_idx";
    DROP INDEX "_ministries_v_version_subdomain_name_idx";
    ALTER TABLE "ministries" DROP COLUMN "subdomain_name";
    ALTER TABLE "_ministries_v" DROP COLUMN "version_subdomain_name";
  `)
}
