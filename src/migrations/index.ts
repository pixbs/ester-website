import * as migration_20261216_143628_initial from './20261216_143628_initial';
import * as migration_20261216_171426_ui_kit from './20261216_171426_ui_kit';
import * as migration_20261216_200520_menu_per_language from './20261216_200520_menu_per_language';
import * as migration_20261216_203000_drop_shared_menu from './20261216_203000_drop_shared_menu';
import * as migration_20261216_203916_page_head from './20261216_203916_page_head';
import * as migration_20261216_210054_person from './20261216_210054_person';
import * as migration_20261216_224221_words from './20261216_224221_words';
import * as migration_20261216_230908_privacy from './20261216_230908_privacy';
import * as migration_20261216_235150_name_without_default from './20261216_235150_name_without_default';
import * as migration_20261217_164831_hero_sky from './20261217_164831_hero_sky';
import * as migration_20261225_205439_areas from './20261225_205439_areas';
import * as migration_20261229_020449_case_pictures from './20261229_020449_case_pictures';
import * as migration_20261229_025139_case_text from './20261229_025139_case_text';
import * as migration_20261229_031003 from './20261229_031003';

export const migrations = [
  {
    up: migration_20261216_143628_initial.up,
    down: migration_20261216_143628_initial.down,
    name: '20261216_143628_initial',
  },
  {
    up: migration_20261216_171426_ui_kit.up,
    down: migration_20261216_171426_ui_kit.down,
    name: '20261216_171426_ui_kit',
  },
  {
    up: migration_20261216_200520_menu_per_language.up,
    down: migration_20261216_200520_menu_per_language.down,
    name: '20261216_200520_menu_per_language',
  },
  {
    up: migration_20261216_203000_drop_shared_menu.up,
    down: migration_20261216_203000_drop_shared_menu.down,
    name: '20261216_203000_drop_shared_menu',
  },
  {
    up: migration_20261216_203916_page_head.up,
    down: migration_20261216_203916_page_head.down,
    name: '20261216_203916_page_head',
  },
  {
    up: migration_20261216_210054_person.up,
    down: migration_20261216_210054_person.down,
    name: '20261216_210054_person',
  },
  {
    up: migration_20261216_224221_words.up,
    down: migration_20261216_224221_words.down,
    name: '20261216_224221_words',
  },
  {
    up: migration_20261216_230908_privacy.up,
    down: migration_20261216_230908_privacy.down,
    name: '20261216_230908_privacy',
  },
  {
    up: migration_20261216_235150_name_without_default.up,
    down: migration_20261216_235150_name_without_default.down,
    name: '20261216_235150_name_without_default',
  },
  {
    up: migration_20261217_164831_hero_sky.up,
    down: migration_20261217_164831_hero_sky.down,
    name: '20261217_164831_hero_sky',
  },
  {
    up: migration_20261225_205439_areas.up,
    down: migration_20261225_205439_areas.down,
    name: '20261225_205439_areas',
  },
  {
    up: migration_20261229_020449_case_pictures.up,
    down: migration_20261229_020449_case_pictures.down,
    name: '20261229_020449_case_pictures',
  },
  {
    up: migration_20261229_025139_case_text.up,
    down: migration_20261229_025139_case_text.down,
    name: '20261229_025139_case_text',
  },
  {
    up: migration_20261229_031003.up,
    down: migration_20261229_031003.down,
    name: '20261229_031003'
  },
];
