import * as migration_20260812_001744_initial_production_schema from './20260812_001744_initial_production_schema';
import * as migration_20260813_130414_featured_article_image_override from './20260813_130414_featured_article_image_override';

export const migrations = [
  {
    up: migration_20260812_001744_initial_production_schema.up,
    down: migration_20260812_001744_initial_production_schema.down,
    name: '20260812_001744_initial_production_schema',
  },
  {
    up: migration_20260813_130414_featured_article_image_override.up,
    down: migration_20260813_130414_featured_article_image_override.down,
    name: '20260813_130414_featured_article_image_override'
  },
];
