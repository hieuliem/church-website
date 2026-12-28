import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "hymns"
      ADD COLUMN IF NOT EXISTS "alias" varchar;
    ALTER TABLE "_hymns_v"
      ADD COLUMN IF NOT EXISTS "version_alias" varchar;

    CREATE UNIQUE INDEX IF NOT EXISTS "hymns_alias_idx" ON "hymns" USING btree ("alias");
    CREATE INDEX IF NOT EXISTS "_hymns_v_version_version_alias_idx" ON "_hymns_v" USING btree ("version_alias");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "_hymns_v_version_version_alias_idx";
    DROP INDEX IF EXISTS "hymns_alias_idx";
    ALTER TABLE "_hymns_v" DROP COLUMN IF EXISTS "version_alias";
    ALTER TABLE "hymns" DROP COLUMN IF EXISTS "alias";
  `)
}
