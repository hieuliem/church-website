import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "liturgical_days" ADD COLUMN "title_with_cycle" varchar;
    ALTER TABLE "_liturgical_days_v" ADD COLUMN "version_title_with_cycle" varchar;

    UPDATE "liturgical_days"
    SET "title_with_cycle" = "title_vietnamese"
      || CASE
        WHEN "sunday_cycle" IS NOT NULL THEN ' - Year ' || UPPER("sunday_cycle"::text)
        WHEN "weekday_cycle" IS NOT NULL THEN ' - Year ' || UPPER("weekday_cycle"::text)
        ELSE ''
      END;

    UPDATE "_liturgical_days_v"
    SET "version_title_with_cycle" = "version_title_vietnamese"
      || CASE
        WHEN "version_sunday_cycle" IS NOT NULL THEN ' - Year ' || UPPER("version_sunday_cycle"::text)
        WHEN "version_weekday_cycle" IS NOT NULL THEN ' - Year ' || UPPER("version_weekday_cycle"::text)
        ELSE ''
      END;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "liturgical_days" DROP COLUMN "title_with_cycle";
    ALTER TABLE "_liturgical_days_v" DROP COLUMN "version_title_with_cycle";
  `)
}
