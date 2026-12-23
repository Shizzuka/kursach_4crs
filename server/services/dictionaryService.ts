/**
 * Сервис управления личным словарём и выбором изучаемого языка.
 */
import type {
  CatalogLevel,
  CuratedCatalogItem,
  DictionaryEntry,
  ItemKind,
  LanguageCode,
  PublicUser,
} from '../../src/shared/types';
import { SUPPORTED_LANGUAGES } from '../../src/shared/gamification';
import { dictionaryRepository } from '../dal/dictionaryRepository';
import { userRepository } from '../dal/userRepository';
import { exportEntriesToCsv, parseBulkImportContent } from '../utils/csvCatalog';
import { ServiceError } from './authService';

const VALID_CATALOG_LEVELS = new Set<CatalogLevel>(['A1', 'A2', 'B1', 'B2', 'C1']);

const CATALOG_CACHE_TTL_MS = 5 * 60 * 1000;
const fullCatalogCache = new Map<string, { items: CuratedCatalogItem[]; topics: string[]; expiresAt: number }>();
const pagedCatalogCache = new Map<
  string,
  {
    items: CuratedCatalogItem[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    topics: string[];
    expiresAt: number;
  }
>();

export function invalidateCatalogCache(): void {
  fullCatalogCache.clear();
  pagedCatalogCache.clear();
}

function ensureValidLanguage(lang: string): LanguageCode {
  if (!SUPPORTED_LANGUAGES.some((l) => l.code === lang)) {
    throw new ServiceError('Выбран неподдерживаемый язык');
  }
  return lang as LanguageCode;
}

export const dictionaryService = {
  async getUserDictionary(
    userId: number,
    language?: string,
    kind?: string
  ): Promise<DictionaryEntry[]> {
    const validLang = language ? ensureValidLanguage(language) : undefined;
    const validKind: ItemKind | undefined =
      kind === 'word' || kind === 'grammar' ? kind : undefined;
    return dictionaryRepository.listByUser(userId, validLang, validKind);
  },

  async getCatalog(language?: string): Promise<CuratedCatalogItem[]> {
    const validLang = language ? ensureValidLanguage(language) : undefined;
    const cacheKey = validLang ?? '__all__';
    const cached = fullCatalogCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.items;
    }
    const items = await dictionaryRepository.listCatalog(validLang);
    const topics = Array.from(new Set(items.map((i) => i.topic || 'Общая лексика'))).sort((a, b) =>
      a.localeCompare(b, 'ru')
    );
    fullCatalogCache.set(cacheKey, {
      items,
      topics,
      expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
    });
    return items;
  },

  async getCatalogPage(params: {
    language?: string;
    kind?: string;
    level?: string;
    topic?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    items: CuratedCatalogItem[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    topics: string[];
  }> {
    const validLang = params.language ? ensureValidLanguage(params.language) : undefined;
    const validKind: ItemKind | undefined =
      params.kind === 'word' || params.kind === 'grammar' ? params.kind : undefined;

    let validLevel: CatalogLevel | undefined;
    if (params.level && params.level !== 'all') {
      const upper = params.level.trim().toUpperCase() as CatalogLevel;
      if (!VALID_CATALOG_LEVELS.has(upper)) {
        throw new ServiceError('Выберите уровень от A1 до C1');
      }
      validLevel = upper;
    }

    const topic = params.topic && params.topic !== 'all' ? params.topic.trim() : undefined;
    const search = params.search?.trim() || undefined;
    const page = Math.max(1, Number.isInteger(params.page) ? Number(params.page) : 1);
    const pageSize = Math.max(
      1,
      Math.min(1600, Number.isInteger(params.limit) ? Number(params.limit) : 40)
    );

    const cacheKey = JSON.stringify({
      l: validLang ?? '',
      k: validKind ?? '',
      lv: validLevel ?? '',
      t: topic ?? '',
      q: search?.toLowerCase() ?? '',
      p: page,
      s: pageSize,
    });
    const cached = pagedCatalogCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      const { expiresAt: _exp, ...payload } = cached;
      return payload;
    }

    const [pageData, topics] = await Promise.all([
      dictionaryRepository.listCatalogPaged({
        language: validLang,
        kind: validKind,
        level: validLevel,
        topic,
        search,
        page,
        pageSize,
      }),
      dictionaryRepository.listCatalogTopics(validLang),
    ]);

    const totalPages = Math.max(1, Math.ceil(pageData.total / pageSize));
    const result = {
      items: pageData.items,
      total: pageData.total,
      page,
      pageSize,
      totalPages,
      topics,
    };
    if (pagedCatalogCache.size > 200) {
      pagedCatalogCache.clear();
    }
    pagedCatalogCache.set(cacheKey, {
      ...result,
      expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
    });
    return result;
  },

  async addDirectEntry(
    userId: number,
    payload: {
      language: string;
      kind: string;
      term: string;
      translation: string;
      transcription?: string;
      exampleSentence?: string;
      grammarNote?: string;
    }
  ): Promise<DictionaryEntry> {
    const language = ensureValidLanguage(payload.language);
    const kind: ItemKind = payload.kind === 'grammar' ? 'grammar' : 'word';
    const term = payload.term?.trim() ?? '';
    const translation = payload.translation?.trim() ?? '';

    if (term.length < 1 || term.length > 180) {
      throw new ServiceError('Слово или конструкция не должны быть пустыми (до 180 символов)');
    }
    if (translation.length < 1 || translation.length > 240) {
      throw new ServiceError('Укажите перевод или пояснение конструкции');
    }

    const duplicate = await dictionaryRepository.existsForUser(userId, language, term);
    if (duplicate) {
      throw new ServiceError('Эта запись уже добавлена в ваш словарь для выбранного языка', 409);
    }

    return dictionaryRepository.createEntry({
      userId,
      language,
      kind,
      term,
      translation,
      transcription: payload.transcription,
      exampleSentence: payload.exampleSentence,
      grammarNote: payload.grammarNote,
    });
  },

  async addFromCatalog(userId: number, catalogId: number): Promise<DictionaryEntry> {
    const item = await dictionaryRepository.findCatalogItemById(catalogId);
    if (!item) {
      throw new ServiceError('Предложенный вариант не найден в каталоге', 404);
    }

    const duplicate = await dictionaryRepository.existsForUser(
      userId,
      item.language,
      item.term
    );
    if (duplicate) {
      throw new ServiceError('Этот вариант уже сохранён в вашем словаре', 409);
    }

    return dictionaryRepository.createEntry({
      userId,
      language: item.language,
      kind: item.kind,
      term: item.term,
      translation: item.translation,
      transcription: item.transcription,
      exampleSentence: item.exampleSentence,
      grammarNote: item.grammarNote,
    });
  },

  async addBatchFromCatalog(
    userId: number,
    payload: {
      language: string;
      kind?: string;
      level?: string;
      topic?: string;
      limit?: number;
    }
  ): Promise<{ addedCount: number; skippedCount: number; remainingCount: number }> {
    const language = ensureValidLanguage(String(payload.language ?? '').trim());

    let kind: ItemKind | undefined;
    if (payload.kind && payload.kind !== 'all') {
      if (payload.kind !== 'word' && payload.kind !== 'grammar') {
        throw new ServiceError('Некорректный тип записи каталога');
      }
      kind = payload.kind;
    }

    let level: CatalogLevel | undefined;
    if (payload.level && payload.level !== 'all') {
      const normalizedLevel = String(payload.level).trim().toUpperCase() as CatalogLevel;
      if (!VALID_CATALOG_LEVELS.has(normalizedLevel)) {
        throw new ServiceError('Выберите уровень от A1 до C1');
      }
      level = normalizedLevel;
    }

    const topic =
      payload.topic && payload.topic !== 'all' ? String(payload.topic).trim() : undefined;

    const rawLimit = payload.limit !== undefined ? Number(payload.limit) : 25;
    if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 100) {
      throw new ServiceError('Размер подборки должен быть целым числом от 1 до 100');
    }

    const candidates = await dictionaryRepository.listCatalogFiltered({
      language,
      kind,
      level,
      topic,
    });
    if (candidates.length === 0) {
      return { addedCount: 0, skippedCount: 0, remainingCount: 0 };
    }

    const existing = await dictionaryRepository.listByUser(userId, language);
    const existingTerms = new Set(existing.map((e) => e.term.trim().toLowerCase()));
    const unsaved = candidates.filter((c) => !existingTerms.has(c.term.trim().toLowerCase()));
    const skippedCount = candidates.length - unsaved.length;

    const batch = unsaved.slice(0, rawLimit);
    if (batch.length === 0) {
      return { addedCount: 0, skippedCount, remainingCount: 0 };
    }

    const result = await dictionaryRepository.insertEntriesBatch(userId, batch);
    return {
      addedCount: result.addedCount,
      skippedCount: skippedCount + result.skippedCount,
      remainingCount: Math.max(0, unsaved.length - result.addedCount),
    };
  },

  async updateEntry(
    userId: number,
    entryId: number,
    payload: {
      kind?: string;
      term?: string;
      translation?: string;
      transcription?: string;
      exampleSentence?: string;
      grammarNote?: string;
    }
  ): Promise<DictionaryEntry> {
    const existing = await dictionaryRepository.findByIdForUser(entryId, userId);
    if (!existing) {
      throw new ServiceError('Запись словаря не найдена', 404);
    }

    const term = payload.term !== undefined ? payload.term.trim() : existing.term;
    const translation =
      payload.translation !== undefined ? payload.translation.trim() : existing.translation;
    const kind: ItemKind =
      payload.kind !== undefined
        ? payload.kind === 'grammar'
          ? 'grammar'
          : 'word'
        : existing.kind;

    if (term.length < 1 || term.length > 180) {
      throw new ServiceError('Слово или конструкция не должны быть пустыми (до 180 символов)');
    }
    if (translation.length < 1 || translation.length > 240) {
      throw new ServiceError('Укажите перевод или пояснение конструкции');
    }

    const duplicate = await dictionaryRepository.existsForUser(
      userId,
      existing.language,
      term,
      entryId
    );
    if (duplicate) {
      throw new ServiceError('Другая запись с таким термином уже существует для этого языка', 409);
    }

    const updated = await dictionaryRepository.updateEntry(entryId, userId, {
      kind,
      term,
      translation,
      transcription: payload.transcription,
      exampleSentence: payload.exampleSentence,
      grammarNote: payload.grammarNote,
    });
    if (!updated) {
      throw new ServiceError('Запись словаря не найдена', 404);
    }
    return updated;
  },

  async deleteEntry(userId: number, entryId: number): Promise<void> {
    const removed = await dictionaryRepository.deleteEntry(entryId, userId);
    if (!removed) {
      throw new ServiceError('Запись словаря не найдена', 404);
    }
  },

  async importEntriesFromData(
    userId: number,
    payload: {
      language: string;
      format: string;
      content: string;
    }
  ): Promise<{
    addedCount: number;
    skippedCount: number;
    invalidCount: number;
    totalRows: number;
    errors: string[];
  }> {
    const language = ensureValidLanguage(String(payload.language ?? '').trim());
    const format: 'csv' | 'json' =
      String(payload.format ?? 'csv').trim().toLowerCase() === 'json' ? 'json' : 'csv';
    const rawContent = String(payload.content ?? '');

    if (!rawContent.trim()) {
      throw new ServiceError('Содержимое файла для импорта не должно быть пустым');
    }

    const parsed = parseBulkImportContent(format, rawContent, language);
    if (parsed.items.length === 0) {
      return {
        addedCount: 0,
        skippedCount: 0,
        invalidCount: parsed.invalidCount,
        totalRows: parsed.totalRows,
        errors: parsed.errors.length > 0 ? parsed.errors : ['Не удалось распознать ни одной корректной записи'],
      };
    }

    const result = await dictionaryRepository.insertEntriesBatch(userId, parsed.items);
    return {
      addedCount: result.addedCount,
      skippedCount: result.skippedCount,
      invalidCount: parsed.invalidCount,
      totalRows: parsed.totalRows,
      errors: parsed.errors,
    };
  },

  async exportUserDictionaryCsv(userId: number, language?: string): Promise<string> {
    const validLang = language ? ensureValidLanguage(language) : undefined;
    const entries = await dictionaryRepository.listByUser(userId, validLang);
    return exportEntriesToCsv(entries);
  },

  async switchTargetLanguage(userId: number, language: string): Promise<PublicUser> {
    const validLang = ensureValidLanguage(language);
    const updated = await userRepository.updateProfile(userId, { targetLanguage: validLang });
    if (!updated) {
      throw new ServiceError('Пользователь не найден', 404);
    }
    return updated;
  },
};
