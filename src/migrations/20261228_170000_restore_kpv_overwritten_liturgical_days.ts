import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "liturgical_days"
    SET
      "title_vietnamese" = 'Chúa Nhật IV Mùa Vọng',
      "liturgical_calendar_key" = 'advent_4_sunday',
      "sunday_cycle" = 'b',
      "weekday_cycle" = 'i'
    WHERE ("date" AT TIME ZONE 'UTC')::date = DATE '2026-12-20'
      AND ("title_vietnamese" = 'Chúa Nhật Tuần IV Mùa Vọng' OR "sunday_cycle" IS NULL);

    UPDATE "liturgical_days"
    SET
      "title_vietnamese" = 'Lễ Chúa Giáng Sinh',
      "liturgical_calendar_key" = 'nativity_of_the_lord',
      "sunday_cycle" = 'b',
      "weekday_cycle" = 'i'
    WHERE ("date" AT TIME ZONE 'UTC')::date = DATE '2026-12-25'
      AND ("title_vietnamese" IN ('Lễ Giáng Sinh', 'Lễ Chúa Giáng Sinh') OR "sunday_cycle" IS NULL);

    UPDATE "liturgical_days"
    SET
      "title_vietnamese" = 'Lễ Thánh Gia Thất',
      "liturgical_calendar_key" = 'holy_family_of_jesus_mary_and_joseph',
      "sunday_cycle" = 'b',
      "weekday_cycle" = 'i'
    WHERE ("date" AT TIME ZONE 'UTC')::date = DATE '2026-12-27'
      AND ("title_vietnamese" = 'Lễ Thánh Gia Thất' OR "sunday_cycle" IS NULL);

    UPDATE "liturgical_days"
    SET
      "title_vietnamese" = 'Lễ Đức Maria, Mẹ Thiên Chúa',
      "liturgical_calendar_key" = 'mary_mother_of_god',
      "sunday_cycle" = 'b',
      "weekday_cycle" = 'i'
    WHERE ("date" AT TIME ZONE 'UTC')::date = DATE '2027-01-01'
      AND ("liturgical_calendar_key" IN ('mary-mother-of-god', 'mary_mother_of_god') OR "sunday_cycle" IS NULL);

    UPDATE "liturgical_days"
    SET
      "title_vietnamese" = 'Lễ Chúa Hiển Linh',
      "liturgical_calendar_key" = 'epiphany_of_the_lord',
      "sunday_cycle" = 'b',
      "weekday_cycle" = 'i'
    WHERE ("date" AT TIME ZONE 'UTC')::date = DATE '2027-01-03'
      AND ("liturgical_calendar_key" IN ('epiphany', 'epiphany_of_the_lord') OR "sunday_cycle" IS NULL);

    UPDATE "liturgical_days"
    SET
      "sunday_cycle" = CASE
        WHEN ("date" AT TIME ZONE 'UTC')::date BETWEEN DATE '2025-11-30' AND DATE '2026-11-28'
          THEN 'a'::enum_liturgical_days_sunday_cycle
        WHEN ("date" AT TIME ZONE 'UTC')::date BETWEEN DATE '2026-11-29' AND DATE '2027-11-27'
          THEN 'b'::enum_liturgical_days_sunday_cycle
        WHEN ("date" AT TIME ZONE 'UTC')::date BETWEEN DATE '2027-11-28' AND DATE '2028-12-02'
          THEN 'c'::enum_liturgical_days_sunday_cycle
        ELSE "sunday_cycle"
      END
    WHERE "sunday_cycle" IS NULL
      AND "rank"::text IN ('sunday', 'solemnity', 'feast');

    UPDATE "liturgical_days"
    SET
      "weekday_cycle" = CASE
        WHEN ("date" AT TIME ZONE 'UTC')::date BETWEEN DATE '2025-11-30' AND DATE '2026-11-28'
          THEN 'ii'::enum_liturgical_days_weekday_cycle
        WHEN ("date" AT TIME ZONE 'UTC')::date BETWEEN DATE '2026-11-29' AND DATE '2027-11-27'
          THEN 'i'::enum_liturgical_days_weekday_cycle
        WHEN ("date" AT TIME ZONE 'UTC')::date BETWEEN DATE '2027-11-28' AND DATE '2028-12-02'
          THEN 'ii'::enum_liturgical_days_weekday_cycle
        ELSE "weekday_cycle"
      END
    WHERE "weekday_cycle" IS NULL;

    UPDATE "liturgical_days"
    SET "title_with_cycle" = "title_vietnamese"
      || CASE
        WHEN "sunday_cycle" IS NOT NULL THEN ' - Year ' || UPPER("sunday_cycle"::text)
        WHEN "weekday_cycle" IS NOT NULL THEN ' - Year ' || UPPER("weekday_cycle"::text)
        ELSE ''
      END;

    UPDATE "_liturgical_days_v" AS v
    SET
      "version_title_vietnamese" = d."title_vietnamese",
      "version_liturgical_calendar_key" = d."liturgical_calendar_key",
      "version_sunday_cycle" = d."sunday_cycle"::text::enum__liturgical_days_v_version_sunday_cycle,
      "version_weekday_cycle" = d."weekday_cycle"::text::enum__liturgical_days_v_version_weekday_cycle,
      "version_title_with_cycle" = d."title_with_cycle"
    FROM "liturgical_days" AS d
    WHERE v."parent_id" = d."id"
      AND v."latest" = true;
  `)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Data repair migration; intentionally no-op on down.
}
