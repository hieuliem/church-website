import { type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    INSERT INTO "liturgical_days" (
      "date",
      "title_vietnamese",
      "title_english",
      "season",
      "rank",
      "color",
      "sunday_cycle",
      "readings_u_r_l",
      "suggested_songs_u_r_l",
      "updated_at",
      "created_at",
      "_status"
    )
    VALUES
      ('2026-08-15T00:00:00.000Z', 'Lễ Đức Mẹ Hồn Xác Lên Trời', 'The Assumption of the Blessed Virgin Mary', 'ordinary-time', 'solemnity', 'white', NULL, 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-08-16T00:00:00.000Z', 'Chúa Nhật XX Thường Niên', 'Twentieth Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-08-23T00:00:00.000Z', 'Chúa Nhật XXI Thường Niên', 'Twenty-first Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-08-30T00:00:00.000Z', 'Chúa Nhật XXII Thường Niên', 'Twenty-second Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-09-06T00:00:00.000Z', 'Chúa Nhật XXIII Thường Niên', 'Twenty-third Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-09-13T00:00:00.000Z', 'Chúa Nhật XXIV Thường Niên', 'Twenty-fourth Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-09-20T00:00:00.000Z', 'Chúa Nhật XXV Thường Niên', 'Twenty-fifth Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-09-27T00:00:00.000Z', 'Chúa Nhật XXVI Thường Niên', 'Twenty-sixth Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-10-04T00:00:00.000Z', 'Chúa Nhật XXVII Thường Niên', 'Twenty-seventh Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-10-11T00:00:00.000Z', 'Chúa Nhật XXVIII Thường Niên', 'Twenty-eighth Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-10-18T00:00:00.000Z', 'Chúa Nhật XXIX Thường Niên', 'Twenty-ninth Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-10-25T00:00:00.000Z', 'Chúa Nhật XXX Thường Niên', 'Thirtieth Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-11-01T00:00:00.000Z', 'Lễ Các Thánh Nam Nữ', 'Solemnity of All Saints', 'ordinary-time', 'solemnity', 'white', NULL, 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-11-08T00:00:00.000Z', 'Chúa Nhật XXXII Thường Niên', 'Thirty-second Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-11-15T00:00:00.000Z', 'Chúa Nhật XXXIII Thường Niên', 'Thirty-third Sunday in Ordinary Time', 'ordinary-time', 'sunday', 'green', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-11-22T00:00:00.000Z', 'Lễ Chúa Giêsu Kitô Vua Vũ Trụ', 'Our Lord Jesus Christ, King of the Universe', 'ordinary-time', 'solemnity', 'white', 'a', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-11-29T00:00:00.000Z', 'Chúa Nhật I Mùa Vọng', 'First Sunday of Advent', 'advent', 'sunday', 'violet', 'b', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-12-06T00:00:00.000Z', 'Chúa Nhật II Mùa Vọng', 'Second Sunday of Advent', 'advent', 'sunday', 'violet', 'b', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-12-13T00:00:00.000Z', 'Chúa Nhật III Mùa Vọng', 'Third Sunday of Advent', 'advent', 'sunday', 'rose', 'b', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-12-20T00:00:00.000Z', 'Chúa Nhật IV Mùa Vọng', 'Fourth Sunday of Advent', 'advent', 'sunday', 'violet', 'b', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-12-25T00:00:00.000Z', 'Lễ Chúa Giáng Sinh', 'The Nativity of the Lord', 'christmas', 'solemnity', 'white', NULL, 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published'),
      ('2026-12-27T00:00:00.000Z', 'Lễ Thánh Gia Thất', 'The Holy Family of Jesus, Mary and Joseph', 'christmas', 'feast', 'white', 'b', 'https://ktcgkpv.org/readings/mass-reading', 'https://tgpsaigon.net/diem-tin/bai-hat-phung-vu-30', now(), now(), 'published')
    ON CONFLICT ("date") DO NOTHING;
  `)
}

// Starter content is intentionally preserved if this migration is rolled back.
export async function down(): Promise<void> {}
