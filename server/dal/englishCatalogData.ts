/**
 * Агрегированный кураторский каталог английского языка (A1–C1):
 * 1 600 уникальных карточек — 1 500 высокочастотных и академических слов
 * (по 300 на уровень) и 100 грамматических конструкций (по 20 на уровень).
 */
import type { CatalogLevel } from '../../src/shared/types';
import { EN_GRAMMAR_ALL } from './catalog/enGrammar';
import { EN_WORDS_A1_A2 } from './catalog/enWordsA1A2';
import { EN_WORDS_A1_EXTRA } from './catalog/enWordsA1Extra';
import { EN_WORDS_A2_EXTRA } from './catalog/enWordsA2Extra';
import { EN_WORDS_B1_B2 } from './catalog/enWordsB1B2';
import { EN_WORDS_B1_EXTRA } from './catalog/enWordsB1Extra';
import { EN_WORDS_B2_EXTRA } from './catalog/enWordsB2Extra';
import { EN_WORDS_C1 } from './catalog/enWordsC1';
import { EN_WORDS_C1_EXTRA } from './catalog/enWordsC1Extra';
import type { CatalogSeedTuple } from './catalog/types';

export type { CatalogSeedTuple };

export const ENGLISH_CATALOG_LEVELS: CatalogLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const ENGLISH_CATALOG_SEED: CatalogSeedTuple[] = [
  ...EN_WORDS_A1_A2,
  ...EN_WORDS_A1_EXTRA,
  ...EN_WORDS_A2_EXTRA,
  ...EN_WORDS_B1_B2,
  ...EN_WORDS_B1_EXTRA,
  ...EN_WORDS_B2_EXTRA,
  ...EN_WORDS_C1,
  ...EN_WORDS_C1_EXTRA,
  ...EN_GRAMMAR_ALL,
];
