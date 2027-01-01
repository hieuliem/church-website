import * as migration_20260812_001744_initial_production_schema from './20260812_001744_initial_production_schema'
import * as migration_20260813_130414_featured_article_image_override from './20260813_130414_featured_article_image_override'
import * as migration_20260813_225330_liturgical_calendar_foundation from './20260813_225330_liturgical_calendar_foundation'
import * as migration_20260814_093520_parish_song_set from './20260814_093520_parish_song_set'
import * as migration_20260814_101200_calendar_starter_content from './20260814_101200_calendar_starter_content'
import * as migration_20260814_102500_calendar_admin_versions from './20260814_102500_calendar_admin_versions'
import * as migration_20260817_194507_posts_page_content from './20260817_194507_posts_page_content'
import * as migration_20260819_111542_weekly_formation_carousel from './20260819_111542_weekly_formation_carousel'
import * as migration_20260819_221427_liturgical_cycle_renewal from './20260819_221427_liturgical_cycle_renewal'
import * as migration_20260820_001500_liturgical_date_only_noon from './20260820_001500_liturgical_date_only_noon'
import * as migration_20260820_150000_user_roles from './20260820_150000_user_roles'
import * as migration_20260820_160000_calendar_contributor_role from './20260820_160000_calendar_contributor_role'
import * as migration_20260821_090000_announcement_scheduling from './20260821_090000_announcement_scheduling'
import * as migration_20260821_113000_temporary_death_notice_tab from './20260821_113000_temporary_death_notice_tab'
import * as migration_20260821_184917_shared_ministry_calendars from './20260821_184917_shared_ministry_calendars'
import * as migration_20260821_190000_vsl_school_calendar from './20260821_190000_vsl_school_calendar'
import * as migration_20260822_212916_persistent_vsl_family_enrollment from './20260822_212916_persistent_vsl_family_enrollment'
import * as migration_20260822_233636_pending_vsl_family_review from './20260822_233636_pending_vsl_family_review'
import * as migration_20260825_003336_vsl_school_page_settings from './20260825_003336_vsl_school_page_settings'
import * as migration_20260825_021102_vsl_school_data_security_exchange from './20260825_021102_vsl_school_data_security_exchange'
import * as migration_20260825_210342_vsl_class_rosters from './20260825_210342_vsl_class_rosters'
import * as migration_20260825_224556_vsl_school_teacher_role from './20260825_224556_vsl_school_teacher_role'
import * as migration_20260826_201546_vsl_non_parish_family_id from './20260826_201546_vsl_non_parish_family_id'
import * as migration_20260827_145618_vsl_assisted_registration from './20260827_145618_vsl_assisted_registration'
import * as migration_20260830_030646_homepage_formation_playlist_sources from './20260830_030646_homepage_formation_playlist_sources'
import * as migration_20260901_003622 from './20260901_003622'
import * as migration_20260903_155942_ministry_pages from './20260903_155942_ministry_pages'
import * as migration_20260904_170000_ministry_section_labels from './20260904_170000_ministry_section_labels'
import * as migration_20260904_180000_group_manager from './20260904_180000_group_manager'
import * as migration_20260904_190000_kpv_reading_sync from './20260904_190000_kpv_reading_sync'
import * as migration_20260905_120000_ministry_subdomain_name from './20260905_120000_ministry_subdomain_name'
import * as migration_20261029_120000_song_score_upload from './20261029_120000_song_score_upload'
import * as migration_20261101_120000_song_mp3_url from './20261101_120000_song_mp3_url'
import * as migration_20261102_161341 from './20261102_161341'
import * as migration_20261102_165655 from './20261102_165655'
import * as migration_20261102_181846_hymn_option_lists from './20261102_181846_hymn_option_lists'
import * as migration_20261102_190000_liturgical_day_mass_moment_relationship from './20261102_190000_liturgical_day_mass_moment_relationship'
import * as migration_20261103_050000_hymn_suggested_seasons_relationship from './20261103_050000_hymn_suggested_seasons_relationship'
import * as migration_20261103_051200_hymn_author_fields from './20261103_051200_hymn_author_fields'
import * as migration_20261103_141712_hymns_manager_group_song_sets from './20261103_141712_hymns_manager_group_song_sets'
import * as migration_20261103_150000_liturgical_day_cycle_title from './20261103_150000_liturgical_day_cycle_title'
import * as migration_20261103_164800_calendar_hymn_set_draft_fields from './20261103_164800_calendar_hymn_set_draft_fields'
import * as migration_20261103_190500_hymn_authors_relationship from './20261103_190500_hymn_authors_relationship'
import * as migration_20261117_070000_group_songbook_drive from './20261117_070000_group_songbook_drive'
import * as migration_20261225_160000_homepage_vatican_news from './20261225_160000_homepage_vatican_news'
import * as migration_20261225_170000_homepage_vatican_news_collaborations from './20261225_170000_homepage_vatican_news_collaborations'
import * as migration_20261225_210000_homepage_vatican_news_featured_schedule from './20261225_210000_homepage_vatican_news_featured_schedule'
import * as migration_20261228_170000_restore_kpv_overwritten_liturgical_days from './20261228_170000_restore_kpv_overwritten_liturgical_days'
import * as migration_20261228_180000_hymn_mp3_upload from './20261228_180000_hymn_mp3_upload'
import * as migration_20261228_183000_hymn_alias from './20261228_183000_hymn_alias'
import * as migration_20270101_140000_reading_reference_icatholic_source from './20270101_140000_reading_reference_icatholic_source'

export const migrations = [
  {
    up: migration_20260812_001744_initial_production_schema.up,
    down: migration_20260812_001744_initial_production_schema.down,
    name: '20260812_001744_initial_production_schema',
  },
  {
    up: migration_20260813_130414_featured_article_image_override.up,
    down: migration_20260813_130414_featured_article_image_override.down,
    name: '20260813_130414_featured_article_image_override',
  },
  {
    up: migration_20260813_225330_liturgical_calendar_foundation.up,
    down: migration_20260813_225330_liturgical_calendar_foundation.down,
    name: '20260813_225330_liturgical_calendar_foundation',
  },
  {
    up: migration_20260814_093520_parish_song_set.up,
    down: migration_20260814_093520_parish_song_set.down,
    name: '20260814_093520_parish_song_set',
  },
  {
    up: migration_20260814_101200_calendar_starter_content.up,
    down: migration_20260814_101200_calendar_starter_content.down,
    name: '20260814_101200_calendar_starter_content',
  },
  {
    up: migration_20260814_102500_calendar_admin_versions.up,
    down: migration_20260814_102500_calendar_admin_versions.down,
    name: '20260814_102500_calendar_admin_versions',
  },
  {
    up: migration_20260817_194507_posts_page_content.up,
    down: migration_20260817_194507_posts_page_content.down,
    name: '20260817_194507_posts_page_content',
  },
  {
    up: migration_20260819_111542_weekly_formation_carousel.up,
    down: migration_20260819_111542_weekly_formation_carousel.down,
    name: '20260819_111542_weekly_formation_carousel',
  },
  {
    up: migration_20260819_221427_liturgical_cycle_renewal.up,
    down: migration_20260819_221427_liturgical_cycle_renewal.down,
    name: '20260819_221427_liturgical_cycle_renewal',
  },
  {
    up: migration_20260820_001500_liturgical_date_only_noon.up,
    down: migration_20260820_001500_liturgical_date_only_noon.down,
    name: '20260820_001500_liturgical_date_only_noon',
  },
  {
    up: migration_20260820_150000_user_roles.up,
    down: migration_20260820_150000_user_roles.down,
    name: '20260820_150000_user_roles',
  },
  {
    up: migration_20260820_160000_calendar_contributor_role.up,
    down: migration_20260820_160000_calendar_contributor_role.down,
    name: '20260820_160000_calendar_contributor_role',
  },
  {
    up: migration_20260821_090000_announcement_scheduling.up,
    down: migration_20260821_090000_announcement_scheduling.down,
    name: '20260821_090000_announcement_scheduling',
  },
  {
    up: migration_20260821_113000_temporary_death_notice_tab.up,
    down: migration_20260821_113000_temporary_death_notice_tab.down,
    name: '20260821_113000_temporary_death_notice_tab',
  },
  {
    up: migration_20260821_184917_shared_ministry_calendars.up,
    down: migration_20260821_184917_shared_ministry_calendars.down,
    name: '20260821_184917_shared_ministry_calendars',
  },
  {
    up: migration_20260821_190000_vsl_school_calendar.up,
    down: migration_20260821_190000_vsl_school_calendar.down,
    name: '20260821_190000_vsl_school_calendar',
  },
  {
    up: migration_20260822_212916_persistent_vsl_family_enrollment.up,
    down: migration_20260822_212916_persistent_vsl_family_enrollment.down,
    name: '20260822_212916_persistent_vsl_family_enrollment',
  },
  {
    up: migration_20260822_233636_pending_vsl_family_review.up,
    down: migration_20260822_233636_pending_vsl_family_review.down,
    name: '20260822_233636_pending_vsl_family_review',
  },
  {
    up: migration_20260825_003336_vsl_school_page_settings.up,
    down: migration_20260825_003336_vsl_school_page_settings.down,
    name: '20260825_003336_vsl_school_page_settings',
  },
  {
    up: migration_20260825_021102_vsl_school_data_security_exchange.up,
    down: migration_20260825_021102_vsl_school_data_security_exchange.down,
    name: '20260825_021102_vsl_school_data_security_exchange',
  },
  {
    up: migration_20260825_210342_vsl_class_rosters.up,
    down: migration_20260825_210342_vsl_class_rosters.down,
    name: '20260825_210342_vsl_class_rosters',
  },
  {
    up: migration_20260825_224556_vsl_school_teacher_role.up,
    down: migration_20260825_224556_vsl_school_teacher_role.down,
    name: '20260825_224556_vsl_school_teacher_role',
  },
  {
    up: migration_20260826_201546_vsl_non_parish_family_id.up,
    down: migration_20260826_201546_vsl_non_parish_family_id.down,
    name: '20260826_201546_vsl_non_parish_family_id',
  },
  {
    up: migration_20260827_145618_vsl_assisted_registration.up,
    down: migration_20260827_145618_vsl_assisted_registration.down,
    name: '20260827_145618_vsl_assisted_registration',
  },
  {
    up: migration_20260830_030646_homepage_formation_playlist_sources.up,
    down: migration_20260830_030646_homepage_formation_playlist_sources.down,
    name: '20260830_030646_homepage_formation_playlist_sources',
  },
  {
    up: migration_20260901_003622.up,
    down: migration_20260901_003622.down,
    name: '20260901_003622',
  },
  {
    up: migration_20260903_155942_ministry_pages.up,
    down: migration_20260903_155942_ministry_pages.down,
    name: '20260903_155942_ministry_pages',
  },
  {
    up: migration_20260904_170000_ministry_section_labels.up,
    down: migration_20260904_170000_ministry_section_labels.down,
    name: '20260904_170000_ministry_section_labels',
  },
  {
    up: migration_20260904_180000_group_manager.up,
    down: migration_20260904_180000_group_manager.down,
    name: '20260904_180000_group_manager',
  },
  {
    up: migration_20260904_190000_kpv_reading_sync.up,
    down: migration_20260904_190000_kpv_reading_sync.down,
    name: '20260904_190000_kpv_reading_sync',
  },
  {
    up: migration_20260905_120000_ministry_subdomain_name.up,
    down: migration_20260905_120000_ministry_subdomain_name.down,
    name: '20260905_120000_ministry_subdomain_name',
  },
  {
    up: migration_20261029_120000_song_score_upload.up,
    down: migration_20261029_120000_song_score_upload.down,
    name: '20261029_120000_song_score_upload',
  },
  {
    up: migration_20261101_120000_song_mp3_url.up,
    down: migration_20261101_120000_song_mp3_url.down,
    name: '20261101_120000_song_mp3_url',
  },
  {
    up: migration_20261102_161341.up,
    down: migration_20261102_161341.down,
    name: '20261102_161341',
  },
  {
    up: migration_20261102_165655.up,
    down: migration_20261102_165655.down,
    name: '20261102_165655',
  },
  {
    up: migration_20261102_181846_hymn_option_lists.up,
    down: migration_20261102_181846_hymn_option_lists.down,
    name: '20261102_181846_hymn_option_lists',
  },
  {
    up: migration_20261102_190000_liturgical_day_mass_moment_relationship.up,
    down: migration_20261102_190000_liturgical_day_mass_moment_relationship.down,
    name: '20261102_190000_liturgical_day_mass_moment_relationship',
  },
  {
    up: migration_20261103_050000_hymn_suggested_seasons_relationship.up,
    down: migration_20261103_050000_hymn_suggested_seasons_relationship.down,
    name: '20261103_050000_hymn_suggested_seasons_relationship',
  },
  {
    up: migration_20261103_051200_hymn_author_fields.up,
    down: migration_20261103_051200_hymn_author_fields.down,
    name: '20261103_051200_hymn_author_fields',
  },
  {
    up: migration_20261103_141712_hymns_manager_group_song_sets.up,
    down: migration_20261103_141712_hymns_manager_group_song_sets.down,
    name: '20261103_141712_hymns_manager_group_song_sets',
  },
  {
    up: migration_20261103_150000_liturgical_day_cycle_title.up,
    down: migration_20261103_150000_liturgical_day_cycle_title.down,
    name: '20261103_150000_liturgical_day_cycle_title',
  },
  {
    up: migration_20261103_164800_calendar_hymn_set_draft_fields.up,
    down: migration_20261103_164800_calendar_hymn_set_draft_fields.down,
    name: '20261103_164800_calendar_hymn_set_draft_fields',
  },
  {
    up: migration_20261103_190500_hymn_authors_relationship.up,
    down: migration_20261103_190500_hymn_authors_relationship.down,
    name: '20261103_190500_hymn_authors_relationship',
  },
  {
    up: migration_20261117_070000_group_songbook_drive.up,
    down: migration_20261117_070000_group_songbook_drive.down,
    name: '20261117_070000_group_songbook_drive',
  },
  {
    up: migration_20261225_160000_homepage_vatican_news.up,
    down: migration_20261225_160000_homepage_vatican_news.down,
    name: '20261225_160000_homepage_vatican_news',
  },
  {
    up: migration_20261225_170000_homepage_vatican_news_collaborations.up,
    down: migration_20261225_170000_homepage_vatican_news_collaborations.down,
    name: '20261225_170000_homepage_vatican_news_collaborations',
  },
  {
    up: migration_20261225_210000_homepage_vatican_news_featured_schedule.up,
    down: migration_20261225_210000_homepage_vatican_news_featured_schedule.down,
    name: '20261225_210000_homepage_vatican_news_featured_schedule',
  },
  {
    up: migration_20261228_170000_restore_kpv_overwritten_liturgical_days.up,
    down: migration_20261228_170000_restore_kpv_overwritten_liturgical_days.down,
    name: '20261228_170000_restore_kpv_overwritten_liturgical_days',
  },
  {
    up: migration_20261228_180000_hymn_mp3_upload.up,
    down: migration_20261228_180000_hymn_mp3_upload.down,
    name: '20261228_180000_hymn_mp3_upload',
  },
  {
    up: migration_20261228_183000_hymn_alias.up,
    down: migration_20261228_183000_hymn_alias.down,
    name: '20261228_183000_hymn_alias',
  },
  {
    up: migration_20270101_140000_reading_reference_icatholic_source.up,
    down: migration_20270101_140000_reading_reference_icatholic_source.down,
    name: '20270101_140000_reading_reference_icatholic_source',
  },
]
