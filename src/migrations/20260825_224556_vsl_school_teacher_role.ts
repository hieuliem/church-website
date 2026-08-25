import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_users_role" ADD VALUE IF NOT EXISTS 'school-teacher';
  ALTER TABLE "school_staff" ADD COLUMN "user_account_id" integer;
  ALTER TABLE "school_staff" ADD CONSTRAINT "school_staff_user_account_id_users_id_fk" FOREIGN KEY ("user_account_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "school_staff_user_account_idx" ON "school_staff" USING btree ("user_account_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "school_staff" DROP CONSTRAINT "school_staff_user_account_id_users_id_fk";
  DROP INDEX "school_staff_user_account_idx";
  ALTER TABLE "school_staff" DROP COLUMN "user_account_id";`)
}

// The role value is intentionally retained on rollback so existing teacher accounts remain valid.
