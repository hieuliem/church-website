import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "liturgical_days_parish_song_set" ADD COLUMN IF NOT EXISTS "moment_id" integer;
   ALTER TABLE "_liturgical_days_v_version_parish_song_set" ADD COLUMN IF NOT EXISTS "moment_id" integer;

   UPDATE "liturgical_days_parish_song_set" AS "l"
   SET "moment_id" = "m"."id"
   FROM "mass_moments" AS "m"
   WHERE "l"."moment"::text = "m"."value";

   UPDATE "_liturgical_days_v_version_parish_song_set" AS "l"
   SET "moment_id" = "m"."id"
   FROM "mass_moments" AS "m"
   WHERE "l"."moment"::text = "m"."value";

   ALTER TABLE "liturgical_days_parish_song_set" ADD CONSTRAINT "liturgical_days_parish_song_set_moment_id_mass_moments_id_fk" FOREIGN KEY ("moment_id") REFERENCES "public"."mass_moments"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "_liturgical_days_v_version_parish_song_set" ADD CONSTRAINT "_liturgical_days_v_version_parish_song_set_moment_id_mass_moments_id_fk" FOREIGN KEY ("moment_id") REFERENCES "public"."mass_moments"("id") ON DELETE set null ON UPDATE no action;

   CREATE INDEX "liturgical_days_parish_song_set_moment_idx" ON "liturgical_days_parish_song_set" USING btree ("moment_id");
   CREATE INDEX "_liturgical_days_v_version_parish_song_set_moment_idx" ON "_liturgical_days_v_version_parish_song_set" USING btree ("moment_id");

   ALTER TABLE "liturgical_days_parish_song_set" DROP COLUMN "moment";
   ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP COLUMN "moment";
   DROP TYPE "public"."enum_liturgical_days_parish_song_set_moment";
   DROP TYPE "public"."enum__liturgical_days_v_version_parish_song_set_moment";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_liturgical_days_parish_song_set_moment" AS ENUM('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');
   CREATE TYPE "public"."enum__liturgical_days_v_version_parish_song_set_moment" AS ENUM('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');

   ALTER TABLE "liturgical_days_parish_song_set" ADD COLUMN "moment" "enum_liturgical_days_parish_song_set_moment";
   ALTER TABLE "_liturgical_days_v_version_parish_song_set" ADD COLUMN "moment" "enum__liturgical_days_v_version_parish_song_set_moment";

   UPDATE "liturgical_days_parish_song_set" AS "l"
   SET "moment" = "m"."value"::"enum_liturgical_days_parish_song_set_moment"
   FROM "mass_moments" AS "m"
   WHERE "l"."moment_id" = "m"."id"
     AND "m"."value" IN ('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');

   UPDATE "_liturgical_days_v_version_parish_song_set" AS "l"
   SET "moment" = "m"."value"::"enum__liturgical_days_v_version_parish_song_set_moment"
   FROM "mass_moments" AS "m"
   WHERE "l"."moment_id" = "m"."id"
     AND "m"."value" IN ('entrance', 'responsorial-psalm', 'offertory', 'communion', 'recessional');

   ALTER TABLE "liturgical_days_parish_song_set" DROP CONSTRAINT "liturgical_days_parish_song_set_moment_id_mass_moments_id_fk";
   ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP CONSTRAINT IF EXISTS "_liturgical_days_v_version_parish_song_set_moment_id_mass_moments_id_fk";
   ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP CONSTRAINT IF EXISTS "_liturgical_days_v_version_parish_song_set_moment_id_mass_momen";

   DROP INDEX "liturgical_days_parish_song_set_moment_idx";
   DROP INDEX "_liturgical_days_v_version_parish_song_set_moment_idx";

   ALTER TABLE "liturgical_days_parish_song_set" DROP COLUMN "moment_id";
   ALTER TABLE "_liturgical_days_v_version_parish_song_set" DROP COLUMN "moment_id";`)
}
