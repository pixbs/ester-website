import * as migration_20261216_143628_initial from './20261216_143628_initial';
import * as migration_20261216_171426_ui_kit from './20261216_171426_ui_kit';

export const migrations = [
  {
    up: migration_20261216_143628_initial.up,
    down: migration_20261216_143628_initial.down,
    name: '20261216_143628_initial',
  },
  {
    up: migration_20261216_171426_ui_kit.up,
    down: migration_20261216_171426_ui_kit.down,
    name: '20261216_171426_ui_kit'
  },
];
