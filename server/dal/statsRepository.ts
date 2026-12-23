/**
 * Слой доступа к данным статистики обучения, тренировочных сессий и агрегатов администрирования.
 */
import type {
  AdminDashboardStats,
  DailyActivityPoint,
  ExerciseMode,
  LanguageCode,
  RecentSessionItem,
  UserStatistics,
} from '../../src/shared/types';
import { getDatabase } from './database';

export const statsRepository = {
  async recordSession(params: {
    userId: number;
    language: LanguageCode;
    mode: ExerciseMode;
    totalItems: number;
    correctItems: number;
    accuracy: number;
    xpEarned: number;
  }): Promise<void> {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO exercise_sessions
        (user_id, language, mode, total_items, correct_items, accuracy, xp_earned, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      params.userId,
      params.language,
      params.mode,
      params.totalItems,
      params.correctItems,
      params.accuracy,
      params.xpEarned,
      new Date().toISOString()
    );
  },

  async getUserStats(userId: number): Promise<UserStatistics | null> {
    const db = getDatabase();
    const userRow = db
      .prepare('SELECT xp, streak_days, daily_goal FROM users WHERE id = ?')
      .get(userId) as { xp: number; streak_days: number; daily_goal: number } | undefined;
    if (!userRow) return null;

    const nowIso = new Date().toISOString();
    const wordAgg = db
      .prepare(`
        SELECT
          COUNT(*) as totalWords,
          SUM(CASE WHEN mastery_level >= 3 THEN 1 ELSE 0 END) as masteredWords,
          SUM(CASE WHEN next_review_at <= ? THEN 1 ELSE 0 END) as dueForReview,
          SUM(CASE WHEN kind = 'grammar' THEN 1 ELSE 0 END) as grammarCount
        FROM dictionary_entries
        WHERE user_id = ?
      `)
      .get(nowIso, userId) as {
      totalWords: number;
      masteredWords: number | null;
      dueForReview: number | null;
      grammarCount: number | null;
    };

    const sessAgg = db
      .prepare(`
        SELECT
          COUNT(*) as totalSessions,
          AVG(accuracy) as avgAcc
        FROM exercise_sessions
        WHERE user_id = ?
      `)
      .get(userId) as { totalSessions: number; avgAcc: number | null };

    const byLangRows = db
      .prepare(`
        SELECT
          language,
          COUNT(*) as count,
          SUM(CASE WHEN mastery_level >= 3 THEN 1 ELSE 0 END) as mastered
        FROM dictionary_entries
        WHERE user_id = ?
        GROUP BY language
      `)
      .all(userId) as Array<{ language: LanguageCode; count: number; mastered: number | null }>;

    const todayDate = nowIso.slice(0, 10);
    const todayRow = db
      .prepare(`
        SELECT COALESCE(SUM(xp_earned), 0) as todayXp
        FROM exercise_sessions
        WHERE user_id = ? AND substr(created_at, 1, 10) = ?
      `)
      .get(userId, todayDate) as { todayXp: number };

    // Активность за последние 7 дней
    const dailyActivity: DailyActivityPoint[] = [];
    for (let i = 6; i >= 0; i--) {
      const dateStr = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      const dayRow = db
        .prepare(`
          SELECT
            COUNT(*) as exercisesCount,
            COALESCE(SUM(total_items), 0) as wordsReviewed,
            COALESCE(SUM(xp_earned), 0) as xpEarned
          FROM exercise_sessions
          WHERE user_id = ? AND substr(created_at, 1, 10) = ?
        `)
        .get(userId, dateStr) as {
        exercisesCount: number;
        wordsReviewed: number;
        xpEarned: number;
      };
      dailyActivity.push({
        date: dateStr,
        exercisesCount: dayRow.exercisesCount,
        wordsReviewed: dayRow.wordsReviewed,
        xpEarned: dayRow.xpEarned,
      });
    }

    const recentRows = db
      .prepare(`
        SELECT id, language, mode, total_items, correct_items, accuracy, xp_earned, created_at
        FROM exercise_sessions
        WHERE user_id = ?
        ORDER BY created_at DESC, id DESC
        LIMIT 10
      `)
      .all(userId) as Array<{
      id: number;
      language: LanguageCode;
      mode: ExerciseMode;
      total_items: number;
      correct_items: number;
      accuracy: number;
      xp_earned: number;
      created_at: string;
    }>;

    const recentSessions: RecentSessionItem[] = recentRows.map((r) => ({
      id: r.id,
      language: r.language,
      mode: r.mode,
      totalItems: r.total_items,
      correctItems: r.correct_items,
      accuracy: r.accuracy,
      xpEarned: r.xp_earned,
      createdAt: r.created_at,
    }));

    return {
      totalWords: wordAgg.totalWords,
      masteredWords: wordAgg.masteredWords ?? 0,
      dueForReview: wordAgg.dueForReview ?? 0,
      grammarCount: wordAgg.grammarCount ?? 0,
      totalSessions: sessAgg.totalSessions,
      averageAccuracy: Math.round(sessAgg.avgAcc ?? 0),
      xp: userRow.xp,
      streakDays: userRow.streak_days,
      dailyGoal: userRow.daily_goal,
      todayXp: todayRow.todayXp,
      byLanguage: byLangRows.map((r) => ({
        language: r.language,
        count: r.count,
        mastered: r.mastered ?? 0,
      })),
      dailyActivity,
      recentSessions,
    };
  },

  async getAdminStats(): Promise<AdminDashboardStats> {
    const db = getDatabase();
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();

    const userTotals = db
      .prepare(`
        SELECT
          COUNT(*) as totalUsers,
          SUM(CASE WHEN last_active_at >= ? THEN 1 ELSE 0 END) as activeUsers7d,
          SUM(CASE WHEN is_blocked = 1 THEN 1 ELSE 0 END) as blockedUsers
        FROM users
      `)
      .get(sevenDaysAgo) as {
      totalUsers: number;
      activeUsers7d: number | null;
      blockedUsers: number | null;
    };

    const dictTotals = db
      .prepare('SELECT COUNT(*) as cnt FROM dictionary_entries')
      .get() as { cnt: number };

    const sessTotals = db
      .prepare('SELECT COUNT(*) as cnt, AVG(accuracy) as avgAcc FROM exercise_sessions')
      .get() as { cnt: number; avgAcc: number | null };

    const langRows = db
      .prepare(`
        SELECT
          u.target_language as language,
          COUNT(DISTINCT u.id) as learners,
          (SELECT COUNT(*) FROM dictionary_entries d WHERE d.language = u.target_language) as entries
        FROM users u
        GROUP BY u.target_language
      `)
      .all() as Array<{ language: LanguageCode; learners: number; entries: number }>;

    const userListRows = db
      .prepare(`
        SELECT
          u.id, u.username, u.email, u.display_name, u.role, u.target_language,
          u.native_language, u.bio, u.daily_goal, u.xp, u.streak_days,
          u.is_blocked, u.created_at, u.last_active_at,
          (SELECT COUNT(*) FROM dictionary_entries d WHERE d.user_id = u.id) as wordsCount,
          (SELECT COUNT(*) FROM exercise_sessions s WHERE s.user_id = u.id) as sessionsCount,
          (SELECT COALESCE(ROUND(AVG(s.accuracy)), 0) FROM exercise_sessions s WHERE s.user_id = u.id) as avgAccuracy
        FROM users u
        ORDER BY u.created_at DESC
      `)
      .all() as Array<{
      id: number;
      username: string;
      email: string;
      display_name: string;
      role: 'user' | 'admin';
      target_language: LanguageCode;
      native_language: string;
      bio: string;
      daily_goal: number;
      xp: number;
      streak_days: number;
      is_blocked: number;
      created_at: string;
      last_active_at: string;
      wordsCount: number;
      sessionsCount: number;
      avgAccuracy: number;
    }>;

    return {
      totalUsers: userTotals.totalUsers,
      activeUsers7d: userTotals.activeUsers7d ?? 0,
      blockedUsers: userTotals.blockedUsers ?? 0,
      totalDictionaryEntries: dictTotals.cnt,
      totalExerciseSessions: sessTotals.cnt,
      averagePlatformAccuracy: Math.round(sessTotals.avgAcc ?? 0),
      languageDistribution: langRows,
      users: userListRows.map((u) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        displayName: u.display_name,
        role: u.role,
        targetLanguage: u.target_language,
        nativeLanguage: u.native_language,
        bio: u.bio,
        dailyGoal: u.daily_goal,
        xp: u.xp,
        streakDays: u.streak_days,
        isBlocked: Boolean(u.is_blocked),
        createdAt: u.created_at,
        lastActiveAt: u.last_active_at,
        wordsCount: u.wordsCount,
        sessionsCount: u.sessionsCount,
        avgAccuracy: u.avgAccuracy,
      })),
    };
  },
};
