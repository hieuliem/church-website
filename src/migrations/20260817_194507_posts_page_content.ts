import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "posts_page" (
	  "id" serial PRIMARY KEY NOT NULL,
	  "eyebrow" varchar DEFAULT 'Parish Journal',
	  "heading" varchar DEFAULT 'Reflections & Stories' NOT NULL,
	  "description" varchar DEFAULT 'Reflections, parish news, and stories of faith from the CHỨNG NHÂN community.',
	  "updated_at" timestamp(3) with time zone,
	  "created_at" timestamp(3) with time zone
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "posts_page" CASCADE;`)
}
