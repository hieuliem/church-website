import { type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    INSERT INTO "_liturgical_days_v" (
      "parent_id",
      "version_date",
      "version_title_vietnamese",
      "version_title_english",
      "version_season",
      "version_rank",
      "version_color",
      "version_sunday_cycle",
      "version_weekday_cycle",
      "version_readings_u_r_l",
      "version_suggested_songs_u_r_l",
      "version_parish_song_set_p_d_f_u_r_l",
      "version_preparation_notes",
      "version_updated_at",
      "version_created_at",
      "version__status",
      "created_at",
      "updated_at",
      "latest",
      "autosave"
    )
    SELECT
      day."id",
      day."date",
      day."title_vietnamese",
      day."title_english",
      day."season"::text::"public"."enum__liturgical_days_v_version_season",
      day."rank"::text::"public"."enum__liturgical_days_v_version_rank",
      day."color"::text::"public"."enum__liturgical_days_v_version_color",
      day."sunday_cycle"::text::"public"."enum__liturgical_days_v_version_sunday_cycle",
      day."weekday_cycle"::text::"public"."enum__liturgical_days_v_version_weekday_cycle",
      day."readings_u_r_l",
      day."suggested_songs_u_r_l",
      day."parish_song_set_p_d_f_u_r_l",
      day."preparation_notes",
      day."updated_at",
      day."created_at",
      day."_status"::text::"public"."enum__liturgical_days_v_version_status",
      now(),
      now(),
      true,
      false
    FROM "liturgical_days" AS day
    WHERE NOT EXISTS (
      SELECT 1
      FROM "_liturgical_days_v" AS version
      WHERE version."parent_id" = day."id"
    );

    INSERT INTO "parish_events" (
      "title",
      "summary",
      "start_at",
      "all_day",
      "category",
      "location",
      "updated_at",
      "created_at",
      "_status"
    )
    SELECT
      'STARTER — Edit this parish event',
      'Replace this draft with a real parish activity, confirm its date and details, then publish it.',
      '2026-08-22T18:00:00.000Z',
      false,
      'community',
      'Add the event location',
      now(),
      now(),
      'draft'
    WHERE NOT EXISTS (
      SELECT 1
      FROM "parish_events"
      WHERE "title" = 'STARTER — Edit this parish event'
    );

    INSERT INTO "_parish_events_v" (
      "parent_id",
      "version_title",
      "version_summary",
      "version_start_at",
      "version_end_at",
      "version_all_day",
      "version_category",
      "version_ministry_name",
      "version_location",
      "version_related_liturgical_day_id",
      "version_registration_u_r_l",
      "version_contact_email",
      "version_image_id",
      "version_updated_at",
      "version_created_at",
      "version__status",
      "created_at",
      "updated_at",
      "latest",
      "autosave"
    )
    SELECT
      event."id",
      event."title",
      event."summary",
      event."start_at",
      event."end_at",
      event."all_day",
      event."category"::text::"public"."enum__parish_events_v_version_category",
      event."ministry_name",
      event."location",
      event."related_liturgical_day_id",
      event."registration_u_r_l",
      event."contact_email",
      event."image_id",
      event."updated_at",
      event."created_at",
      event."_status"::text::"public"."enum__parish_events_v_version_status",
      now(),
      now(),
      true,
      false
    FROM "parish_events" AS event
    WHERE NOT EXISTS (
      SELECT 1
      FROM "_parish_events_v" AS version
      WHERE version."parent_id" = event."id"
    );
  `)
}

// Admin snapshots and starter content are preserved if this migration is rolled back.
export async function down(): Promise<void> {}
