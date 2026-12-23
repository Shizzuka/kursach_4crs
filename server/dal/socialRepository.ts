/**
 * Слой доступа к данным социальных связей и друзей между пользователями.
 */
import type { FriendRelation, FriendshipStatus, LanguageCode } from '../../src/shared/types';
import { getDatabase } from './database';

export const socialRepository = {
  async listRelations(userId: number): Promise<FriendRelation[]> {
    const db = getDatabase();
    const rows = db
      .prepare(`
        SELECT
          f.id as friendshipId,
          f.requester_id as requesterId,
          f.addressee_id as addresseeId,
          f.status as status,
          u.id as peerId,
          u.username as username,
          u.display_name as displayName,
          u.target_language as targetLanguage,
          u.xp as xp,
          u.streak_days as streakDays
        FROM friendships f
        JOIN users u ON u.id = CASE WHEN f.requester_id = ? THEN f.addressee_id ELSE f.requester_id END
        WHERE (f.requester_id = ? OR f.addressee_id = ?) AND f.status != 'declined'
        ORDER BY f.status ASC, u.xp DESC
      `)
      .all(userId, userId, userId) as Array<{
      friendshipId: number;
      requesterId: number;
      addresseeId: number;
      status: FriendshipStatus;
      peerId: number;
      username: string;
      displayName: string;
      targetLanguage: LanguageCode;
      xp: number;
      streakDays: number;
    }>;

    return rows.map((r) => ({
      friendshipId: r.friendshipId,
      userId: r.peerId,
      username: r.username,
      displayName: r.displayName,
      targetLanguage: r.targetLanguage,
      xp: r.xp,
      streakDays: r.streakDays,
      status: r.status,
      direction:
        r.status === 'accepted'
          ? 'connected'
          : r.requesterId === userId
            ? 'outgoing'
            : 'incoming',
    }));
  },

  async findBetween(userA: number, userB: number): Promise<{ id: number; status: FriendshipStatus } | null> {
    const db = getDatabase();
    const row = db
      .prepare(`
        SELECT id, status FROM friendships
        WHERE (requester_id = ? AND addressee_id = ?)
           OR (requester_id = ? AND addressee_id = ?)
        LIMIT 1
      `)
      .get(userA, userB, userB, userA) as { id: number; status: FriendshipStatus } | undefined;
    return row ?? null;
  },

  async createRequest(requesterId: number, addresseeId: number): Promise<number> {
    const db = getDatabase();
    const existing = await this.findBetween(requesterId, addresseeId);
    if (existing) {
      db.prepare("UPDATE friendships SET requester_id = ?, addressee_id = ?, status = 'pending', created_at = ? WHERE id = ?").run(
        requesterId,
        addresseeId,
        new Date().toISOString(),
        existing.id
      );
      return existing.id;
    }

    const info = db
      .prepare(`
        INSERT INTO friendships (requester_id, addressee_id, status, created_at)
        VALUES (?, ?, 'pending', ?)
      `)
      .run(requesterId, addresseeId, new Date().toISOString());
    return Number(info.lastInsertRowid);
  },

  async respondRequest(
    friendshipId: number,
    currentUserId: number,
    status: 'accepted' | 'declined'
  ): Promise<boolean> {
    const db = getDatabase();
    const res = db
      .prepare("UPDATE friendships SET status = ? WHERE id = ? AND addressee_id = ? AND status = 'pending'")
      .run(status, friendshipId, currentUserId);
    return Number(res.changes) > 0;
  },

  async removeRelation(friendshipId: number, currentUserId: number): Promise<boolean> {
    const db = getDatabase();
    const res = db
      .prepare('DELETE FROM friendships WHERE id = ? AND (requester_id = ? OR addressee_id = ?)')
      .run(friendshipId, currentUserId, currentUserId);
    return Number(res.changes) > 0;
  },
};
