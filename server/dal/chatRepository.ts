/**
 * Слой доступа к данным истории диалогов с ИИ-помощником.
 */
import type { AiChatMessage, AiPreset, LanguageCode } from '../../src/shared/types';
import { getDatabase } from './database';

interface RawMessageRow {
  id: number;
  user_id: number;
  preset: AiPreset;
  language: LanguageCode;
  sender: 'user' | 'assistant';
  content: string;
  created_at: string;
}

function mapMsg(row: RawMessageRow): AiChatMessage {
  return {
    id: row.id,
    userId: row.user_id,
    preset: row.preset,
    language: row.language,
    sender: row.sender,
    content: row.content,
    createdAt: row.created_at,
  };
}

export const chatRepository = {
  async listMessages(userId: number, preset: AiPreset, language: LanguageCode): Promise<AiChatMessage[]> {
    const db = getDatabase();
    const rows = db
      .prepare(`
        SELECT * FROM ai_messages
        WHERE user_id = ? AND preset = ? AND language = ?
        ORDER BY id ASC
        LIMIT 60
      `)
      .all(userId, preset, language) as unknown as RawMessageRow[];
    return rows.map(mapMsg);
  },

  async appendMessage(params: {
    userId: number;
    preset: AiPreset;
    language: LanguageCode;
    sender: 'user' | 'assistant';
    content: string;
  }): Promise<AiChatMessage> {
    const db = getDatabase();
    const now = new Date().toISOString();
    const info = db
      .prepare(`
        INSERT INTO ai_messages (user_id, preset, language, sender, content, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .run(params.userId, params.preset, params.language, params.sender, params.content, now);

    const row = db
      .prepare('SELECT * FROM ai_messages WHERE id = ?')
      .get(Number(info.lastInsertRowid)) as unknown as RawMessageRow;
    return mapMsg(row);
  },

  async clearHistory(userId: number, preset: AiPreset, language: LanguageCode): Promise<void> {
    const db = getDatabase();
    db.prepare('DELETE FROM ai_messages WHERE user_id = ? AND preset = ? AND language = ?').run(
      userId,
      preset,
      language
    );
  },
};
