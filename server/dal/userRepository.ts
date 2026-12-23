/**
 * Слой доступа к данным пользователей (User Repository).
 * Изолирует SQL-запросы к таблице users от бизнес-логики сервисов.
 */
import type { LanguageCode, PublicUser, UserRole } from '../../src/shared/types';
import { getDatabase } from './database';

export interface UserRecord extends PublicUser {
  passwordHash: string;
}

interface RawUserRow {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  display_name: string;
  role: 'user' | 'admin';
  target_language: LanguageCode;
  native_language: string;
  bio: string;
  daily_goal: number;
  xp: number;
  streak_days: number;
  is_blocked: number;
  email_verified?: number;
  created_at: string;
  last_active_at: string;
}

function mapUserRow(row: RawUserRow): UserRecord {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    passwordHash: row.password_hash,
    displayName: row.display_name,
    role: row.role,
    targetLanguage: row.target_language,
    nativeLanguage: row.native_language,
    bio: row.bio,
    dailyGoal: row.daily_goal,
    xp: row.xp,
    streakDays: row.streak_days,
    isBlocked: Boolean(row.is_blocked),
    emailVerified: Boolean(row.email_verified ?? 1),
    createdAt: row.created_at,
    lastActiveAt: row.last_active_at,
  };
}

export function toPublicUser(record: UserRecord): PublicUser {
  const { passwordHash: _ignored, ...pub } = record;
  return pub;
}

export const userRepository = {
  async findById(id: number): Promise<UserRecord | null> {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as RawUserRow | undefined;
    return row ? mapUserRow(row) : null;
  },

  async findByLogin(login: string): Promise<UserRecord | null> {
    const db = getDatabase();
    const normalized = login.trim().toLowerCase();
    const row = db
      .prepare('SELECT * FROM users WHERE lower(email) = ? OR lower(username) = ? LIMIT 1')
      .get(normalized, normalized) as RawUserRow | undefined;
    return row ? mapUserRow(row) : null;
  },

  async hasAnyAdmin(): Promise<boolean> {
    const db = getDatabase();
    const row = db
      .prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'")
      .get() as { cnt: number };
    return row.cnt > 0;
  },

  async createUser(params: {
    username: string;
    email: string;
    passwordHash: string;
    displayName: string;
    role: Exclude<UserRole, 'guest'>;
    targetLanguage: LanguageCode;
  }): Promise<PublicUser> {
    const db = getDatabase();
    const now = new Date().toISOString();
    const info = db
      .prepare(`
        INSERT INTO users (username, email, password_hash, display_name, role, target_language, created_at, last_active_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        params.username.trim().toLowerCase(),
        params.email.trim().toLowerCase(),
        params.passwordHash,
        params.displayName.trim(),
        params.role,
        params.targetLanguage,
        now,
        now
      );
    const created = await this.findById(Number(info.lastInsertRowid));
    if (!created) {
      throw new Error('Не удалось создать запись пользователя');
    }
    return toPublicUser(created);
  },

  async updateProfile(
    userId: number,
    updates: {
      displayName?: string;
      targetLanguage?: LanguageCode;
      nativeLanguage?: string;
      bio?: string;
      dailyGoal?: number;
    }
  ): Promise<PublicUser | null> {
    const db = getDatabase();
    const current = await this.findById(userId);
    if (!current) return null;

    db.prepare(`
      UPDATE users
      SET display_name = ?,
          target_language = ?,
          native_language = ?,
          bio = ?,
          daily_goal = ?,
          last_active_at = ?
      WHERE id = ?
    `).run(
      updates.displayName !== undefined ? updates.displayName.trim() : current.displayName,
      updates.targetLanguage ?? current.targetLanguage,
      updates.nativeLanguage !== undefined ? updates.nativeLanguage.trim() : current.nativeLanguage,
      updates.bio !== undefined ? updates.bio.trim() : current.bio,
      updates.dailyGoal !== undefined ? updates.dailyGoal : current.dailyGoal,
      new Date().toISOString(),
      userId
    );

    const updated = await this.findById(userId);
    return updated ? toPublicUser(updated) : null;
  },

  async addXpAndTouchStreak(userId: number, deltaXp: number): Promise<void> {
    const db = getDatabase();
    const user = await this.findById(userId);
    if (!user) return;

    const today = new Date().toISOString().slice(0, 10);
    const lastDay = user.lastActiveAt.slice(0, 10);
    let nextStreak = user.streakDays;
    if (lastDay !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      nextStreak = lastDay === yesterday ? user.streakDays + 1 : 1;
    }

    db.prepare(`
      UPDATE users
      SET xp = xp + ?,
          streak_days = ?,
          last_active_at = ?
      WHERE id = ?
    `).run(Math.max(0, Math.round(deltaXp)), nextStreak, new Date().toISOString(), userId);
  },

  async searchLearners(query: string, excludeUserId: number): Promise<PublicUser[]> {
    const db = getDatabase();
    const pattern = `%${query.trim().toLowerCase()}%`;
    const rows = db
      .prepare(`
        SELECT * FROM users
        WHERE id != ? AND is_blocked = 0
          AND (lower(username) LIKE ? OR lower(display_name) LIKE ?)
        ORDER BY xp DESC
        LIMIT 20
      `)
      .all(excludeUserId, pattern, pattern) as unknown as RawUserRow[];
    return rows.map((r) => toPublicUser(mapUserRow(r)));
  },

  async setUserRole(userId: number, role: 'user' | 'admin'): Promise<boolean> {
    const db = getDatabase();
    const res = db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, userId);
    return Number(res.changes) > 0;
  },

  async setUserBlocked(userId: number, isBlocked: boolean): Promise<boolean> {
    const db = getDatabase();
    const res = db
      .prepare('UPDATE users SET is_blocked = ? WHERE id = ?')
      .run(isBlocked ? 1 : 0, userId);
    return Number(res.changes) > 0;
  },

  async updatePasswordHash(userId: number, newHash: string): Promise<boolean> {
    const db = getDatabase();
    const res = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, userId);
    return Number(res.changes) > 0;
  },

  async setEmailVerified(userId: number, verified: boolean): Promise<boolean> {
    const db = getDatabase();
    const res = db
      .prepare('UPDATE users SET email_verified = ? WHERE id = ?')
      .run(verified ? 1 : 0, userId);
    return Number(res.changes) > 0;
  },

  async deleteUser(userId: number): Promise<boolean> {
    const db = getDatabase();
    const res = db.prepare('DELETE FROM users WHERE id = ?').run(userId);
    return Number(res.changes) > 0;
  },
};
