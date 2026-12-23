/**
 * Сервис игровых упражнений, интервального повторения SM-2 и расчёта статистики обучения.
 */
import type {
  DictionaryEntry,
  ExerciseMode,
  LanguageCode,
  UserStatistics,
} from '../../src/shared/types';
import {
  calculateExerciseReward,
  calculateSm2Review,
  SUPPORTED_LANGUAGES,
} from '../../src/shared/gamification';
import { dictionaryRepository } from '../dal/dictionaryRepository';
import { statsRepository } from '../dal/statsRepository';
import { userRepository } from '../dal/userRepository';
import { ServiceError } from './authService';

const VALID_MODES: ExerciseMode[] = ['flashcards', 'quiz', 'typing', 'grammar', 'match', 'cloze'];

export interface ExerciseAttemptInput {
  entryId: number;
  quality: number; // 0..5 для SM-2
  correct: boolean;
}

export const exerciseService = {
  async getPracticeDeck(userId: number, language?: string): Promise<DictionaryEntry[]> {
    const validLang =
      language && SUPPORTED_LANGUAGES.some((l) => l.code === language)
        ? (language as LanguageCode)
        : undefined;

    const allEntries = await dictionaryRepository.listByUser(userId, validLang);
    const nowMs = Date.now();

    // Приоритет: карточки с наступившим временем повторения, затем с наименьшим уровнем владения
    return [...allEntries].sort((a, b) => {
      const aDue = new Date(a.nextReviewAt).getTime() <= nowMs ? 0 : 1;
      const bDue = new Date(b.nextReviewAt).getTime() <= nowMs ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      if (a.masteryLevel !== b.masteryLevel) return a.masteryLevel - b.masteryLevel;
      return a.id - b.id;
    });
  },

  async completeSession(
    userId: number,
    params: {
      language: string;
      mode: string;
      maxCombo: number;
      attempts: ExerciseAttemptInput[];
    }
  ): Promise<{
    xpEarned: number;
    accuracy: number;
    comboBonusXp: number;
    updatedEntries: DictionaryEntry[];
  }> {
    if (!SUPPORTED_LANGUAGES.some((l) => l.code === params.language)) {
      throw new ServiceError('Некорректный код языка');
    }
    if (!VALID_MODES.includes(params.mode as ExerciseMode)) {
      throw new ServiceError('Неизвестный режим упражнения');
    }
    if (!Array.isArray(params.attempts) || params.attempts.length === 0) {
      throw new ServiceError('Не переданы результаты выполнения упражнения');
    }

    const mode = params.mode as ExerciseMode;
    const language = params.language as LanguageCode;
    const updatedEntries: DictionaryEntry[] = [];
    let correctCount = 0;

    const seenIds = new Set<number>();
    const uniqueAttempts = params.attempts.filter((attempt) => {
      const id = Number(attempt.entryId);
      if (!Number.isInteger(id) || id <= 0 || seenIds.has(id)) return false;
      seenIds.add(id);
      return true;
    });

    for (const attempt of uniqueAttempts) {
      const entry = await dictionaryRepository.findByIdForUser(attempt.entryId, userId);
      if (!entry) continue;

      if (attempt.correct) {
        correctCount += 1;
      }

      const clampedQuality = Math.max(0, Math.min(5, Math.round(Number(attempt.quality) || 0)));
      const sm2 = calculateSm2Review(
        {
          repetitions: entry.repetitions,
          intervalDays: entry.intervalDays,
          easeFactor: entry.easeFactor,
        },
        clampedQuality
      );

      const updated = await dictionaryRepository.updateSm2State(entry.id, userId, sm2);
      if (updated) {
        updatedEntries.push(updated);
      }
    }

    const totalCount = Math.max(1, uniqueAttempts.length);
    const reward = calculateExerciseReward(
      correctCount,
      totalCount,
      Math.max(0, Number(params.maxCombo) || 0),
      mode
    );

    await statsRepository.recordSession({
      userId,
      language,
      mode,
      totalItems: totalCount,
      correctItems: correctCount,
      accuracy: reward.accuracy,
      xpEarned: reward.totalXp,
    });

    await userRepository.addXpAndTouchStreak(userId, reward.totalXp);

    return {
      xpEarned: reward.totalXp,
      accuracy: reward.accuracy,
      comboBonusXp: reward.comboBonusXp,
      updatedEntries,
    };
  },

  async getUserStatistics(userId: number): Promise<UserStatistics> {
    const stats = await statsRepository.getUserStats(userId);
    if (!stats) {
      throw new ServiceError('Статистика пользователя не найдена', 404);
    }
    return stats;
  },
};
