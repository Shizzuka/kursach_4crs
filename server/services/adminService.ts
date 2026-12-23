/**
 * Сервис администрирования платформы: агрегированная статистика,
 * управление учётными записями и CRUD кураторского каталога.
 */
import type {
  AdminDashboardStats,
  AdminUserDetail,
  CatalogLevel,
  CuratedCatalogItem,
  ItemKind,
  LanguageCode,
} from '../../src/shared/types';
import { SUPPORTED_LANGUAGES } from '../../src/shared/gamification';
import { dictionaryRepository } from '../dal/dictionaryRepository';
import { statsRepository } from '../dal/statsRepository';
import { toPublicUser, userRepository } from '../dal/userRepository';
import { parseBulkImportContent } from '../utils/csvCatalog';
import { ServiceError } from './authService';
import { invalidateCatalogCache } from './dictionaryService';

const VALID_LEVELS = new Set<CatalogLevel>(['A1', 'A2', 'B1', 'B2', 'C1']);

function isValidLanguage(code: string): code is LanguageCode {
  return SUPPORTED_LANGUAGES.some((l) => l.code === code);
}

function isValidLevel(level: string): level is CatalogLevel {
  return VALID_LEVELS.has(level as CatalogLevel);
}

function normalizeTopic(raw?: string): string {
  const cleaned = String(raw ?? '').trim();
  if (!cleaned) return 'Общая лексика';
  if (cleaned.length > 80) {
    throw new ServiceError('Название темы не должно превышать 80 символов');
  }
  return cleaned;
}

export const adminService = {
  async getDashboardStats(): Promise<AdminDashboardStats> {
    return statsRepository.getAdminStats();
  },

  async getUserDetail(targetUserId: number): Promise<AdminUserDetail> {
    const record = await userRepository.findById(targetUserId);
    if (!record) {
      throw new ServiceError('Пользователь не найден', 404);
    }
    const stats = await statsRepository.getUserStats(targetUserId);
    if (!stats) {
      throw new ServiceError('Статистика пользователя не найдена', 404);
    }
    return {
      user: toPublicUser(record),
      stats,
    };
  },

  async changeUserRole(
    actorUserId: number,
    targetUserId: number,
    role: string
  ): Promise<void> {
    if (actorUserId === targetUserId) {
      throw new ServiceError('Нельзя изменить собственную роль администратора');
    }
    if (role !== 'user' && role !== 'admin') {
      throw new ServiceError('Недопустимая роль пользователя');
    }
    const ok = await userRepository.setUserRole(targetUserId, role);
    if (!ok) {
      throw new ServiceError('Пользователь не найден', 404);
    }
  },

  async toggleBlockUser(
    actorUserId: number,
    targetUserId: number,
    blocked: boolean
  ): Promise<void> {
    if (actorUserId === targetUserId) {
      throw new ServiceError('Нельзя заблокировать собственную учётную запись');
    }
    const ok = await userRepository.setUserBlocked(targetUserId, blocked);
    if (!ok) {
      throw new ServiceError('Пользователь не найден', 404);
    }
  },

  async deleteUser(actorUserId: number, targetUserId: number): Promise<void> {
    if (actorUserId === targetUserId) {
      throw new ServiceError('Нельзя удалить собственную учётную запись');
    }
    const ok = await userRepository.deleteUser(targetUserId);
    if (!ok) {
      throw new ServiceError('Пользователь не найден', 404);
    }
  },

  // --- CRUD кураторского каталога ---
  async listCatalog(language?: string): Promise<CuratedCatalogItem[]> {
    if (language && !isValidLanguage(language)) {
      throw new ServiceError('Неподдерживаемый язык каталога');
    }
    return dictionaryRepository.listCatalog(language as LanguageCode | undefined);
  },

  async createCatalogItem(payload: {
    language?: string;
    kind?: string;
    level?: string;
    topic?: string;
    term?: string;
    translation?: string;
    transcription?: string;
    exampleSentence?: string;
    grammarNote?: string;
  }): Promise<CuratedCatalogItem> {
    const language = String(payload.language ?? 'en').trim();
    const kind = String(payload.kind ?? 'word').trim();
    const level = String(payload.level ?? 'A1').trim().toUpperCase();
    const topic = normalizeTopic(payload.topic);
    const term = String(payload.term ?? '').trim();
    const translation = String(payload.translation ?? '').trim();
    const transcription = String(payload.transcription ?? '').trim();
    const exampleSentence = String(payload.exampleSentence ?? '').trim();
    const grammarNote = String(payload.grammarNote ?? '').trim();

    if (!isValidLanguage(language)) {
      throw new ServiceError('Неподдерживаемый язык');
    }
    if (kind !== 'word' && kind !== 'grammar') {
      throw new ServiceError('Выберите тип: слово или грамматика');
    }
    if (!isValidLevel(level)) {
      throw new ServiceError('Выберите уровень от A1 до C1');
    }
    if (!term || term.length > 160) {
      throw new ServiceError('Термин должен содержать от 1 до 160 символов');
    }
    if (!translation || translation.length > 220) {
      throw new ServiceError('Перевод должен содержать от 1 до 220 символов');
    }

    const exists = await dictionaryRepository.existsCatalogItem(language, term);
    if (exists) {
      throw new ServiceError('Такая карточка уже есть в каталоге для выбранного языка', 409);
    }

    const created = await dictionaryRepository.createCatalogItem({
      language,
      kind: kind as ItemKind,
      level,
      topic,
      term,
      translation,
      transcription: transcription.slice(0, 120),
      exampleSentence: exampleSentence.slice(0, 320),
      grammarNote: grammarNote.slice(0, 260),
    });
    invalidateCatalogCache();
    return created;
  },

  async updateCatalogItem(
    catalogId: number,
    payload: {
      language?: string;
      kind?: string;
      level?: string;
      topic?: string;
      term?: string;
      translation?: string;
      transcription?: string;
      exampleSentence?: string;
      grammarNote?: string;
    }
  ): Promise<CuratedCatalogItem> {
    const existing = await dictionaryRepository.findCatalogItemById(catalogId);
    if (!existing) {
      throw new ServiceError('Карточка каталога не найдена', 404);
    }

    const nextLanguage =
      payload.language !== undefined ? String(payload.language).trim() : existing.language;
    const nextKind = payload.kind !== undefined ? String(payload.kind).trim() : existing.kind;
    const nextLevel =
      payload.level !== undefined ? String(payload.level).trim().toUpperCase() : existing.level;
    const nextTopic =
      payload.topic !== undefined ? normalizeTopic(payload.topic) : existing.topic;
    const nextTerm = payload.term !== undefined ? String(payload.term).trim() : existing.term;
    const nextTranslation =
      payload.translation !== undefined
        ? String(payload.translation).trim()
        : existing.translation;

    if (!isValidLanguage(nextLanguage)) {
      throw new ServiceError('Неподдерживаемый язык');
    }
    if (nextKind !== 'word' && nextKind !== 'grammar') {
      throw new ServiceError('Выберите тип: слово или грамматика');
    }
    if (!isValidLevel(nextLevel)) {
      throw new ServiceError('Выберите уровень от A1 до C1');
    }
    if (!nextTerm || nextTerm.length > 160) {
      throw new ServiceError('Термин должен содержать от 1 до 160 символов');
    }
    if (!nextTranslation || nextTranslation.length > 220) {
      throw new ServiceError('Перевод должен содержать от 1 до 220 символов');
    }

    const duplicate = await dictionaryRepository.existsCatalogItem(
      nextLanguage,
      nextTerm,
      catalogId
    );
    if (duplicate) {
      throw new ServiceError('Дубликат термина в каталоге для выбранного языка', 409);
    }

    const updated = await dictionaryRepository.updateCatalogItem(catalogId, {
      language: nextLanguage,
      kind: nextKind as ItemKind,
      level: nextLevel,
      topic: nextTopic,
      term: nextTerm,
      translation: nextTranslation,
      transcription:
        payload.transcription !== undefined
          ? String(payload.transcription).trim().slice(0, 120)
          : undefined,
      exampleSentence:
        payload.exampleSentence !== undefined
          ? String(payload.exampleSentence).trim().slice(0, 320)
          : undefined,
      grammarNote:
        payload.grammarNote !== undefined
          ? String(payload.grammarNote).trim().slice(0, 260)
          : undefined,
    });
    if (!updated) {
      throw new ServiceError('Карточка каталога не найдена', 404);
    }
    invalidateCatalogCache();
    return updated;
  },

  async deleteCatalogItem(catalogId: number): Promise<void> {
    const ok = await dictionaryRepository.deleteCatalogItem(catalogId);
    if (!ok) {
      throw new ServiceError('Карточка каталога не найдена', 404);
    }
    invalidateCatalogCache();
  },

  async importCatalogFromData(payload: {
    language: string;
    format: string;
    content: string;
  }): Promise<{
    addedCount: number;
    skippedCount: number;
    invalidCount: number;
    totalRows: number;
    errors: string[];
  }> {
    const language = String(payload.language ?? 'en').trim();
    if (!isValidLanguage(language)) {
      throw new ServiceError('Неподдерживаемый язык каталога');
    }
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

    const result = await dictionaryRepository.insertCatalogBatch(parsed.items);
    if (result.addedCount > 0) {
      invalidateCatalogCache();
    }
    return {
      addedCount: result.addedCount,
      skippedCount: result.skippedCount,
      invalidCount: parsed.invalidCount,
      totalRows: parsed.totalRows,
      errors: parsed.errors,
    };
  },
};
