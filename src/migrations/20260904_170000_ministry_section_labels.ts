import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "ministries"
      ADD COLUMN "section_labels_about_eyebrow" varchar DEFAULT 'About & Mission',
      ADD COLUMN "section_labels_about_heading" varchar DEFAULT 'Our life together',
      ADD COLUMN "section_labels_schedule_heading" varchar DEFAULT 'Schedule & rehearsal',
      ADD COLUMN "section_labels_calendar_eyebrow" varchar DEFAULT 'Upcoming Events',
      ADD COLUMN "section_labels_calendar_heading" varchar DEFAULT 'Group calendar',
      ADD COLUMN "section_labels_posts_eyebrow" varchar DEFAULT 'Latest Stories',
      ADD COLUMN "section_labels_posts_heading" varchar,
      ADD COLUMN "section_labels_gallery_eyebrow" varchar DEFAULT 'Celebrations',
      ADD COLUMN "section_labels_gallery_heading" varchar DEFAULT 'Event galleries',
      ADD COLUMN "section_labels_contact_eyebrow" varchar DEFAULT 'Contact & Leadership',
      ADD COLUMN "section_labels_contact_heading" varchar DEFAULT 'Connect with us',
      ADD COLUMN "section_labels_participation_eyebrow" varchar DEFAULT 'Participate',
      ADD COLUMN "section_labels_contact_button_label" varchar DEFAULT 'Contact the ministry';

    ALTER TABLE "_ministries_v"
      ADD COLUMN "version_section_labels_about_eyebrow" varchar DEFAULT 'About & Mission',
      ADD COLUMN "version_section_labels_about_heading" varchar DEFAULT 'Our life together',
      ADD COLUMN "version_section_labels_schedule_heading" varchar DEFAULT 'Schedule & rehearsal',
      ADD COLUMN "version_section_labels_calendar_eyebrow" varchar DEFAULT 'Upcoming Events',
      ADD COLUMN "version_section_labels_calendar_heading" varchar DEFAULT 'Group calendar',
      ADD COLUMN "version_section_labels_posts_eyebrow" varchar DEFAULT 'Latest Stories',
      ADD COLUMN "version_section_labels_posts_heading" varchar,
      ADD COLUMN "version_section_labels_gallery_eyebrow" varchar DEFAULT 'Celebrations',
      ADD COLUMN "version_section_labels_gallery_heading" varchar DEFAULT 'Event galleries',
      ADD COLUMN "version_section_labels_contact_eyebrow" varchar DEFAULT 'Contact & Leadership',
      ADD COLUMN "version_section_labels_contact_heading" varchar DEFAULT 'Connect with us',
      ADD COLUMN "version_section_labels_participation_eyebrow" varchar DEFAULT 'Participate',
      ADD COLUMN "version_section_labels_contact_button_label" varchar DEFAULT 'Contact the ministry';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "ministries"
      DROP COLUMN "section_labels_about_eyebrow",
      DROP COLUMN "section_labels_about_heading",
      DROP COLUMN "section_labels_schedule_heading",
      DROP COLUMN "section_labels_calendar_eyebrow",
      DROP COLUMN "section_labels_calendar_heading",
      DROP COLUMN "section_labels_posts_eyebrow",
      DROP COLUMN "section_labels_posts_heading",
      DROP COLUMN "section_labels_gallery_eyebrow",
      DROP COLUMN "section_labels_gallery_heading",
      DROP COLUMN "section_labels_contact_eyebrow",
      DROP COLUMN "section_labels_contact_heading",
      DROP COLUMN "section_labels_participation_eyebrow",
      DROP COLUMN "section_labels_contact_button_label";

    ALTER TABLE "_ministries_v"
      DROP COLUMN "version_section_labels_about_eyebrow",
      DROP COLUMN "version_section_labels_about_heading",
      DROP COLUMN "version_section_labels_schedule_heading",
      DROP COLUMN "version_section_labels_calendar_eyebrow",
      DROP COLUMN "version_section_labels_calendar_heading",
      DROP COLUMN "version_section_labels_posts_eyebrow",
      DROP COLUMN "version_section_labels_posts_heading",
      DROP COLUMN "version_section_labels_gallery_eyebrow",
      DROP COLUMN "version_section_labels_gallery_heading",
      DROP COLUMN "version_section_labels_contact_eyebrow",
      DROP COLUMN "version_section_labels_contact_heading",
      DROP COLUMN "version_section_labels_participation_eyebrow",
      DROP COLUMN "version_section_labels_contact_button_label";
  `)
}
