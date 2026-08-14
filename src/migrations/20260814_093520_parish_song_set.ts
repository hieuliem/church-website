import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_liturgical_days_parish_song_set_moment" AS ENUM('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');
  CREATE TYPE "public"."enum__liturgical_days_v_version_parish_song_set_moment" AS ENUM('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');
  CREATE TABLE "liturgical_days_parish_song_set" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"moment" "enum_liturgical_days_parish_song_set_moment",
	"title" varchar
  );

  CREATE TABLE "_liturgical_days_v_version_parish_song_set" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"moment" "enum__liturgical_days_v_version_parish_song_set_moment",
	"title" varchar,
	"_uuid" varchar
  );

  ALTER TABLE "liturgical_days" ADD COLUMN "parish_song_set_p_d_f_u_r_l" varchar;
  ALTER TABLE "_liturgical_days_v" ADD COLUMN "version_parish_song_set_p_d_f_u_r_l" varchar;
  ALTER TABLE "liturgical_days_parish_song_set" ADD CONSTRAINT "liturgical_days_parish_song_set_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."liturgical_days"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_liturgical_days_v_version_parish_song_set" ADD CONSTRAINT "_liturgical_days_v_version_parish_song_set_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_liturgical_days_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "liturgical_days_parish_song_set_order_idx" ON "liturgical_days_parish_song_set" USING btree ("_order");
  CREATE INDEX "liturgical_days_parish_song_set_parent_id_idx" ON "liturgical_days_parish_song_set" USING btree ("_parent_id");
  CREATE INDEX "_liturgical_days_v_version_parish_song_set_order_idx" ON "_liturgical_days_v_version_parish_song_set" USING btree ("_order");
  CREATE INDEX "_liturgical_days_v_version_parish_song_set_parent_id_idx" ON "_liturgical_days_v_version_parish_song_set" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "liturgical_days_parish_song_set" CASCADE;
  DROP TABLE "_liturgical_days_v_version_parish_song_set" CASCADE;
  ALTER TABLE "liturgical_days" DROP COLUMN "parish_song_set_p_d_f_u_r_l";
  ALTER TABLE "_liturgical_days_v" DROP COLUMN "version_parish_song_set_p_d_f_u_r_l";
  DROP TYPE "public"."enum_liturgical_days_parish_song_set_moment";
  DROP TYPE "public"."enum__liturgical_days_v_version_parish_song_set_moment";`)
}
