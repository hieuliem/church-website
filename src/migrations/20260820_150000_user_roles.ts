import { type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_users_role" AS ENUM(
        'administrator',
        'editor',
        'calendar-manager',
        'calendar-contributor',
        'contributor'
      );
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END $$;

    ALTER TABLE "users"
      ADD COLUMN IF NOT EXISTS "role" "enum_users_role";

    UPDATE "users"
      SET "role" = 'administrator'
      WHERE "role" IS NULL;

    ALTER TABLE "users"
      ALTER COLUMN "role" SET DEFAULT 'contributor',
      ALTER COLUMN "role" SET NOT NULL;
  `)
}

// Roles guard access to the Admin panel. Retaining the column on rollback is
// safer than silently removing authorization data from existing accounts.
export async function down(): Promise<void> {}
