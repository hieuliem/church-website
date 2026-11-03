import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "hymns" ADD COLUMN IF NOT EXISTS "author" varchar;
    ALTER TABLE "_hymns_v" ADD COLUMN IF NOT EXISTS "version_author" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "hymns" DROP COLUMN IF EXISTS "author";
    ALTER TABLE "_hymns_v" DROP COLUMN IF EXISTS "version_author";
  `)
}
