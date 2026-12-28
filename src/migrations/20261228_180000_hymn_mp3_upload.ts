import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "hymns"
      ADD COLUMN IF NOT EXISTS "mp3_id" integer;
    ALTER TABLE "_hymns_v"
      ADD COLUMN IF NOT EXISTS "version_mp3_id" integer;

    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'hymns_mp3_id_media_id_fk'
      ) THEN
        ALTER TABLE "hymns"
          ADD CONSTRAINT "hymns_mp3_id_media_id_fk"
          FOREIGN KEY ("mp3_id") REFERENCES "public"."media"("id")
          ON DELETE set null ON UPDATE no action;
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = '_hymns_v_version_mp3_id_media_id_fk'
      ) THEN
        ALTER TABLE "_hymns_v"
          ADD CONSTRAINT "_hymns_v_version_mp3_id_media_id_fk"
          FOREIGN KEY ("version_mp3_id") REFERENCES "public"."media"("id")
          ON DELETE set null ON UPDATE no action;
      END IF;
    END $$;

    CREATE INDEX IF NOT EXISTS "hymns_mp3_idx" ON "hymns" USING btree ("mp3_id");
    CREATE INDEX IF NOT EXISTS "_hymns_v_version_version_mp3_idx" ON "_hymns_v" USING btree ("version_mp3_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "_hymns_v_version_version_mp3_idx";
    DROP INDEX IF EXISTS "hymns_mp3_idx";
    ALTER TABLE "_hymns_v" DROP CONSTRAINT IF EXISTS "_hymns_v_version_mp3_id_media_id_fk";
    ALTER TABLE "hymns" DROP CONSTRAINT IF EXISTS "hymns_mp3_id_media_id_fk";
    ALTER TABLE "_hymns_v" DROP COLUMN IF EXISTS "version_mp3_id";
    ALTER TABLE "hymns" DROP COLUMN IF EXISTS "mp3_id";
  `)
}
