import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_parish_events_calendar_groups"
      AS ENUM('parish', 'vsl', 'tntt', 'ocia');
    CREATE TYPE "public"."enum__parish_events_v_version_calendar_groups"
      AS ENUM('parish', 'vsl', 'tntt', 'ocia');

    CREATE TABLE "parish_events_calendar_groups" (
      "order" integer NOT NULL,
      "parent_id" integer NOT NULL,
      "value" "enum_parish_events_calendar_groups",
      "id" serial PRIMARY KEY NOT NULL
    );

    CREATE TABLE "_parish_events_v_version_calendar_groups" (
      "order" integer NOT NULL,
      "parent_id" integer NOT NULL,
      "value" "enum__parish_events_v_version_calendar_groups",
      "id" serial PRIMARY KEY NOT NULL
    );

    ALTER TABLE "parish_events_calendar_groups"
      ADD CONSTRAINT "parish_events_calendar_groups_parent_fk"
      FOREIGN KEY ("parent_id") REFERENCES "public"."parish_events"("id")
      ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "_parish_events_v_version_calendar_groups"
      ADD CONSTRAINT "_parish_events_v_version_calendar_groups_parent_fk"
      FOREIGN KEY ("parent_id") REFERENCES "public"."_parish_events_v"("id")
      ON DELETE cascade ON UPDATE no action;

    CREATE INDEX "parish_events_calendar_groups_order_idx"
      ON "parish_events_calendar_groups" USING btree ("order");
    CREATE INDEX "parish_events_calendar_groups_parent_idx"
      ON "parish_events_calendar_groups" USING btree ("parent_id");
    CREATE INDEX "_parish_events_v_version_calendar_groups_order_idx"
      ON "_parish_events_v_version_calendar_groups" USING btree ("order");
    CREATE INDEX "_parish_events_v_version_calendar_groups_parent_idx"
      ON "_parish_events_v_version_calendar_groups" USING btree ("parent_id");

    INSERT INTO "parish_events_calendar_groups" ("order", "parent_id", "value")
    SELECT 1, event."id", 'parish'::"enum_parish_events_calendar_groups"
    FROM "parish_events" AS event
    WHERE NOT EXISTS (
      SELECT 1 FROM "parish_events_calendar_groups" AS calendar
      WHERE calendar."parent_id" = event."id"
    );

    INSERT INTO "_parish_events_v_version_calendar_groups" ("order", "parent_id", "value")
    SELECT 1, version."id", 'parish'::"enum__parish_events_v_version_calendar_groups"
    FROM "_parish_events_v" AS version
    WHERE NOT EXISTS (
      SELECT 1 FROM "_parish_events_v_version_calendar_groups" AS calendar
      WHERE calendar."parent_id" = version."id"
    );
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE "parish_events_calendar_groups" CASCADE;
    DROP TABLE "_parish_events_v_version_calendar_groups" CASCADE;
    DROP TYPE "public"."enum_parish_events_calendar_groups";
    DROP TYPE "public"."enum__parish_events_v_version_calendar_groups";
  `)
}
