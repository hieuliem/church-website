import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage" ADD COLUMN "formation_carousel_enabled" boolean DEFAULT true;
  ALTER TABLE "homepage" ADD COLUMN "formation_carousel_eyebrow" varchar DEFAULT 'Học Hỏi Đức Tin';
  ALTER TABLE "homepage" ADD COLUMN "formation_carousel_heading" varchar DEFAULT 'Để Lời Chúa thấm sâu vào đời sống.';
  ALTER TABLE "homepage" ADD COLUMN "formation_carousel_description" varchar DEFAULT 'Cùng học hỏi Kinh Thánh và thần học qua những tài liệu được tuyển chọn cho hành trình đức tin mỗi tuần.';
  ALTER TABLE "homepage" ADD COLUMN "formation_carousel_moral_theology_youtube_u_r_l" varchar;
  ALTER TABLE "homepage" ADD COLUMN "formation_carousel_wisdom_books_youtube_u_r_l" varchar;
  ALTER TABLE "homepage" ADD COLUMN "formation_carousel_johannine_youtube_u_r_l" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage" DROP COLUMN "formation_carousel_enabled";
  ALTER TABLE "homepage" DROP COLUMN "formation_carousel_eyebrow";
  ALTER TABLE "homepage" DROP COLUMN "formation_carousel_heading";
  ALTER TABLE "homepage" DROP COLUMN "formation_carousel_description";
  ALTER TABLE "homepage" DROP COLUMN "formation_carousel_moral_theology_youtube_u_r_l";
  ALTER TABLE "homepage" DROP COLUMN "formation_carousel_wisdom_books_youtube_u_r_l";
  ALTER TABLE "homepage" DROP COLUMN "formation_carousel_johannine_youtube_u_r_l";`)
}
