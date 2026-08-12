import * as migration_20260812_001744_initial_production_schema from './20260812_001744_initial_production_schema'

export const migrations = [
  {
    up: migration_20260812_001744_initial_production_schema.up,
    down: migration_20260812_001744_initial_production_schema.down,
    name: '20260812_001744_initial_production_schema',
  },
]
