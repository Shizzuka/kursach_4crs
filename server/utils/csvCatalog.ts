/**
 * Модуль потокового разбора и сериализации словарных карточек в форматах CSV/TSV и JSON.
 * Поддерживает RFC-4180 (кавычки, экранирование "", переводы строк внутри полей),
 * UTF-8 BOM (для корректного открытия кириллицы в Excel), автоопределение разделителя
 * (`,`, `;`, `\t`), а также гибкие заголовки для списков Oxford/NGSL/Anki.
 */
import type { CatalogLevel, DictionaryEntry, ItemKind, LanguageCode } from '../../src/shared/types';

export interface ParsedCatalogCard {
  language: LanguageCode;
  kind: ItemKind;
  level: CatalogLevel;
  topic: string;
  term: string;
  translation: string;
  transcription: string;
  exampleSentence: string;
  grammarNote: string;
}

export interface BulkImportParseResult {
  items: ParsedCatalogCard[];
  invalidCount: number;
  errors: string[];
  totalRows: number;
}

export const MAX_IMPORT_ROWS = 25000;

const VALID_LEVELS = new Set<CatalogLevel>(['A1', 'A2', 'B1', 'B2', 'C1']);

/**
 * Удаляет UTF-8 BOM в начале файла, если он присутствует.
 */
function stripBom(input: string): string {
  return input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
}

/**
 * Определяет разделитель столбцов по первой непустой строке вне кавычек.
 */
function detectDelimiter(sampleLine: string): ',' | ';' | '\t' {
  let inQuotes = false;
  let commas = 0;
  let semis = 0;
  let tabs = 0;
  for (let i = 0; i < sampleLine.length; i++) {
    const ch = sampleLine[i];
    if (ch === '"') {
      if (inQuotes && sampleLine[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (!inQuotes) {
      if (ch === ',') commas += 1;
      else if (ch === ';') semis += 1;
      else if (ch === '\t') tabs += 1;
    }
  }
  if (tabs >= commas && tabs >= semis && tabs > 0) return '\t';
  if (semis > commas) return ';';
  return ',';
}

/**
 * Парсер RFC-4180 CSV/TSV строки в двумерный массив ячеек.
 */
export function parseDelimitedRows(rawContent: string, delimiter?: ',' | ';' | '\t'): string[][] {
  const text = stripBom(rawContent);
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const sep = delimiter ?? detectDelimiter(firstLine);

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === sep) {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') {
        i += 1;
      }
      row.push(field);
      field = '';
      if (row.some((cell) => cell.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
    } else if (ch === '\n') {
      row.push(field);
      field = '';
      if (row.some((cell) => cell.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
    } else {
      field += ch;
    }
  }

  row.push(field);
  if (row.some((cell) => cell.trim().length > 0)) {
    rows.push(row);
  }

  return rows;
}

type CanonicalField =
  | 'term'
  | 'translation'
  | 'kind'
  | 'level'
  | 'topic'
  | 'transcription'
  | 'exampleSentence'
  | 'grammarNote';

const HEADER_ALIASES: Record<string, CanonicalField> = {
  term: 'term',
  word: 'term',
  front: 'term',
  headword: 'term',
  phrase: 'term',
  слово: 'term',
  термин: 'term',
  translation: 'translation',
  meaning: 'translation',
  back: 'translation',
  gloss: 'translation',
  definition: 'translation',
  перевод: 'translation',
  значение: 'translation',
  kind: 'kind',
  type: 'kind',
  category: 'kind',
  тип: 'kind',
  level: 'level',
  cefr: 'level',
  rank: 'level',
  уровень: 'level',
  topic: 'topic',
  theme: 'topic',
  tag: 'topic',
  tags: 'topic',
  тема: 'topic',
  transcription: 'transcription',
  ipa: 'transcription',
  phonetic: 'transcription',
  pronunciation: 'transcription',
  транскрипция: 'transcription',
  examplesentence: 'exampleSentence',
  example_sentence: 'exampleSentence',
  example: 'exampleSentence',
  sentence: 'exampleSentence',
  пример: 'exampleSentence',
  grammarnote: 'grammarNote',
  grammar_note: 'grammarNote',
  note: 'grammarNote',
  notes: 'grammarNote',
  hint: 'grammarNote',
  примечание: 'grammarNote',
  заметка: 'grammarNote',
};

function normalizeHeaderKey(header: string): CanonicalField | null {
  const cleaned = stripBom(header).trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (HEADER_ALIASES[cleaned]) return HEADER_ALIASES[cleaned];
  const compact = cleaned.replace(/_/g, '');
  return HEADER_ALIASES[compact] ?? null;
}

function normalizeKind(raw?: string): ItemKind {
  const val = String(raw ?? '').trim().toLowerCase();
  if (val === 'grammar' || val === 'phrase' || val === 'грамматика' || val === 'конструкция') {
    return 'grammar';
  }
  return 'word';
}

function normalizeLevel(raw?: string): CatalogLevel {
  const val = String(raw ?? '').trim().toUpperCase();
  if (VALID_LEVELS.has(val as CatalogLevel)) {
    return val as CatalogLevel;
  }
  if (val.includes('A1')) return 'A1';
  if (val.includes('A2')) return 'A2';
  if (val.includes('B1')) return 'B1';
  if (val.includes('B2')) return 'B2';
  if (val.includes('C1') || val.includes('C2')) return 'C1';
  return 'B1';
}

function normalizeRecord(
  raw: Partial<Record<CanonicalField, unknown>>,
  language: LanguageCode,
  rowLabel: string,
  errors: string[]
): ParsedCatalogCard | null {
  const term = String(raw.term ?? '').trim();
  const translation = String(raw.translation ?? '').trim();

  if (!term) {
    if (errors.length < 20) errors.push(`${rowLabel}: пустой термин (term)`);
    return null;
  }
  if (term.length > 180) {
    if (errors.length < 20) errors.push(`${rowLabel}: термин длиннее 180 символов`);
    return null;
  }
  if (!translation) {
    if (errors.length < 20) errors.push(`${rowLabel} («${term.slice(0, 30)}»): пустой перевод`);
    return null;
  }
  if (translation.length > 240) {
    if (errors.length < 20) errors.push(`${rowLabel} («${term.slice(0, 30)}»): перевод длиннее 240 символов`);
    return null;
  }

  return {
    language,
    kind: normalizeKind(typeof raw.kind === 'string' ? raw.kind : undefined),
    level: normalizeLevel(typeof raw.level === 'string' ? raw.level : undefined),
    topic: String(raw.topic ?? '').trim().slice(0, 80) || 'Импорт',
    term,
    translation,
    transcription: String(raw.transcription ?? '').trim().slice(0, 120),
    exampleSentence: String(raw.exampleSentence ?? '').trim().slice(0, 320),
    grammarNote: String(raw.grammarNote ?? '').trim().slice(0, 260),
  };
}

/**
 * Разбирает CSV/TSV или JSON содержимое в массив валидированных карточек словаря/каталога.
 */
export function parseBulkImportContent(
  format: 'csv' | 'json',
  rawContent: string,
  language: LanguageCode
): BulkImportParseResult {
  const content = stripBom(String(rawContent ?? '')).trim();
  if (!content) {
    return { items: [], invalidCount: 0, errors: ['Файл или текст импорта пуст'], totalRows: 0 };
  }

  const items: ParsedCatalogCard[] = [];
  const errors: string[] = [];
  let invalidCount = 0;

  if (format === 'json') {
    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      return {
        items: [],
        invalidCount: 1,
        errors: ['Некорректный синтаксис JSON. Ожидается массив объектов [{ term, translation, ... }].'],
        totalRows: 0,
      };
    }

    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown }).items)
        ? (parsed as { items: unknown[] }).items
        : parsed && typeof parsed === 'object' && Array.isArray((parsed as { entries?: unknown }).entries)
          ? (parsed as { entries: unknown[] }).entries
          : null;

    if (!list) {
      return {
        items: [],
        invalidCount: 1,
        errors: ['JSON должен быть массивом записей или объектом с полем "items" / "entries".'],
        totalRows: 0,
      };
    }

    const capped = list.slice(0, MAX_IMPORT_ROWS);
    capped.forEach((entry, idx) => {
      if (!entry || typeof entry !== 'object') {
        invalidCount += 1;
        if (errors.length < 20) errors.push(`Запись #${idx + 1}: ожидается объект`);
        return;
      }
      const obj = entry as Record<string, unknown>;
      const mapped: Partial<Record<CanonicalField, unknown>> = {};
      for (const [key, value] of Object.entries(obj)) {
        const canonical = normalizeHeaderKey(key);
        if (canonical && mapped[canonical] === undefined) {
          mapped[canonical] = value;
        }
      }
      const card = normalizeRecord(mapped, language, `Запись #${idx + 1}`, errors);
      if (card) {
        items.push(card);
      } else {
        invalidCount += 1;
      }
    });

    if (list.length > MAX_IMPORT_ROWS) {
      errors.push(`Обработаны первые ${MAX_IMPORT_ROWS} строк (лимит одной загрузки).`);
    }

    return { items, invalidCount, errors, totalRows: list.length };
  }

  const rows = parseDelimitedRows(content);
  if (rows.length === 0) {
    return { items: [], invalidCount: 0, errors: ['Не найдено ни одной строки CSV/TSV'], totalRows: 0 };
  }

  const firstRowHeaders = rows[0].map((cell) => normalizeHeaderKey(cell));
  const hasHeaderRow =
    firstRowHeaders.includes('term') && firstRowHeaders.includes('translation');

  const dataRows = hasHeaderRow ? rows.slice(1) : rows;
  const capped = dataRows.slice(0, MAX_IMPORT_ROWS);

  capped.forEach((cells, idx) => {
    const lineNum = hasHeaderRow ? idx + 2 : idx + 1;
    const mapped: Partial<Record<CanonicalField, unknown>> = {};

    if (hasHeaderRow) {
      firstRowHeaders.forEach((field, colIdx) => {
        if (field && mapped[field] === undefined) {
          mapped[field] = cells[colIdx] ?? '';
        }
      });
    } else {
      // Формат без заголовков (например, экспорт из Anki: front, back[, example, note])
      mapped.term = cells[0] ?? '';
      mapped.translation = cells[1] ?? '';
      if (cells[2] !== undefined) mapped.exampleSentence = cells[2];
      if (cells[3] !== undefined) mapped.grammarNote = cells[3];
    }

    const card = normalizeRecord(mapped, language, `Строка ${lineNum}`, errors);
    if (card) {
      items.push(card);
    } else {
      invalidCount += 1;
    }
  });

  if (dataRows.length > MAX_IMPORT_ROWS) {
    errors.push(`Обработаны первые ${MAX_IMPORT_ROWS} строк (лимит одной загрузки).`);
  }

  return { items, invalidCount, errors, totalRows: dataRows.length };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\r\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Сериализует записи словаря пользователя в RFC-4180 CSV с UTF-8 BOM.
 */
export function exportEntriesToCsv(entries: DictionaryEntry[]): string {
  const header = [
    'term',
    'translation',
    'kind',
    'language',
    'transcription',
    'exampleSentence',
    'grammarNote',
    'masteryLevel',
    'intervalDays',
    'easeFactor',
    'nextReviewAt',
  ].join(',');

  const lines = entries.map((e) =>
    [
      escapeCsvCell(e.term),
      escapeCsvCell(e.translation),
      escapeCsvCell(e.kind),
      escapeCsvCell(e.language),
      escapeCsvCell(e.transcription),
      escapeCsvCell(e.exampleSentence),
      escapeCsvCell(e.grammarNote),
      escapeCsvCell(e.masteryLevel),
      escapeCsvCell(e.intervalDays),
      escapeCsvCell(e.easeFactor),
      escapeCsvCell(e.nextReviewAt),
    ].join(',')
  );

  return `\uFEFF${[header, ...lines].join('\r\n')}\r\n`;
}
