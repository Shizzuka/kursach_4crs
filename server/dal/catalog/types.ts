/**
 * Общий формат записи сидирования кураторского каталога английского языка (A1–C1).
 */
import type { CatalogLevel, ItemKind } from '../../../src/shared/types';

export type CatalogSeedTuple = [
  language: 'en',
  kind: ItemKind,
  level: CatalogLevel,
  term: string,
  translation: string,
  transcription: string,
  exampleSentence: string,
  grammarNote: string,
  topic: string,
];
