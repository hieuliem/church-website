import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "liturgical_days" ADD COLUMN "liturgical_calendar_key" varchar;
  ALTER TABLE "_liturgical_days_v" ADD COLUMN "version_liturgical_calendar_key" varchar;
  CREATE INDEX "liturgical_days_liturgical_calendar_key_idx" ON "liturgical_days" USING btree ("liturgical_calendar_key");
  CREATE INDEX "_liturgical_days_v_version_version_liturgical_calendar_k_idx" ON "_liturgical_days_v" USING btree ("version_liturgical_calendar_key");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "liturgical_days_liturgical_calendar_key_idx";
  DROP INDEX "_liturgical_days_v_version_version_liturgical_calendar_k_idx";
  ALTER TABLE "liturgical_days" DROP COLUMN "liturgical_calendar_key";
  ALTER TABLE "_liturgical_days_v" DROP COLUMN "version_liturgical_calendar_key";`)
}
