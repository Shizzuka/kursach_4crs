/**
 * Слой доступа к данным личного словаря пользователя и кураторского каталога.
 */
import type {
  CatalogLevel,
  CuratedCatalogItem,
  DictionaryEntry,
  ItemKind,
  LanguageCode,
} from '../../src/shared/types';
import { getDatabase } from './database';

interface RawDictionaryRow {
  id: number;
  user_id: number;
  language: LanguageCode;
  kind: ItemKind;
  term: string;
  translation: string;
  transcription: string;
  example_sentence: string;
  grammar_note: string;
  mastery_level: number;
  repetitions: number;
  interval_days: number;
  ease_factor: number;
  next_review_at: string;
  created_at: string;
}

interface RawCatalogRow {
  id: number;
  language: LanguageCode;
  kind: ItemKind;
  level: CatalogLevel;
  topic: string;
  term: string;
  translation: string;
  transcription: string;
  example_sentence: string;
  grammar_note: string;
}

function mapEntry(row: RawDictionaryRow): DictionaryEntry {
  return {
    id: row.id,
    userId: row.user_id,
    language: row.language,
    kind: row.kind,
    term: row.term,
    translation: row.translation,
    transcription: row.transcription,
    exampleSentence: row.example_sentence,
    grammarNote: row.grammar_note,
    masteryLevel: row.mastery_level,
    repetitions: row.repetitions,
    intervalDays: row.interval_days,
    easeFactor: row.ease_factor,
    nextReviewAt: row.next_review_at,
    createdAt: row.created_at,
  };
}

function mapCatalog(row: RawCatalogRow): CuratedCatalogItem {
  return {
    id: row.id,
    language: row.language,
    kind: row.kind,
    level: row.level,
    topic: row.topic || 'Общая лексика',
    term: row.term,
    translation: row.translation,
    transcription: row.transcription,
    exampleSentence: row.example_sentence,
    grammarNote: row.grammar_note,
  };
}

const LEVEL_SORT_SQL = `
  CASE level
    WHEN 'A1' THEN 1
    WHEN 'A2' THEN 2
    WHEN 'B1' THEN 3
    WHEN 'B2' THEN 4
    WHEN 'C1' THEN 5
    ELSE 9
  END
`;

export const dictionaryRepository = {
  async listByUser(
    userId: number,
    language?: LanguageCode,
    kind?: ItemKind
  ): Promise<DictionaryEntry[]> {
    const db = getDatabase();
    let sql = 'SELECT * FROM dictionary_entries WHERE user_id = ?';
    const params: Array<string | number> = [userId];

    if (language) {
      sql += ' AND language = ?';
      params.push(language);
    }
    if (kind) {
      sql += ' AND kind = ?';
      params.push(kind);
    }
    sql += ' ORDER BY created_at DESC, id DESC';

    const rows = db.prepare(sql).all(...params) as unknown as RawDictionaryRow[];
    return rows.map(mapEntry);
  },

  async findByIdForUser(entryId: number, userId: number): Promise<DictionaryEntry | null> {
    const db = getDatabase();
    const row = db
      .prepare('SELECT * FROM dictionary_entries WHERE id = ? AND user_id = ?')
      .get(entryId, userId) as RawDictionaryRow | undefined;
    return row ? mapEntry(row) : null;
  },

  async existsForUser(
    userId: number,
    language: LanguageCode,
    term: string,
    excludeEntryId?: number
  ): Promise<boolean> {
    const db = getDatabase();
    const row = excludeEntryId
      ? db
          .prepare(
            'SELECT id FROM dictionary_entries WHERE user_id = ? AND language = ? AND lower(term) = ? AND id != ? LIMIT 1'
          )
          .get(userId, language, term.trim().toLowerCase(), excludeEntryId)
      : db
          .prepare(
            'SELECT id FROM dictionary_entries WHERE user_id = ? AND language = ? AND lower(term) = ? LIMIT 1'
          )
          .get(userId, language, term.trim().toLowerCase());
    return Boolean(row);
  },

  async createEntry(params: {
    userId: number;
    language: LanguageCode;
    kind: ItemKind;
    term: string;
    translation: string;
    transcription?: string;
    exampleSentence?: string;
    grammarNote?: string;
  }): Promise<DictionaryEntry> {
    const db = getDatabase();
    const now = new Date().toISOString();
    const info = db
      .prepare(`
        INSERT INTO dictionary_entries
          (user_id, language, kind, term, translation, transcription, example_sentence, grammar_note, mastery_level, repetitions, interval_days, ease_factor, next_review_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 2.5, ?, ?)
      `)
      .run(
        params.userId,
        params.language,
        params.kind,
        params.term.trim(),
        params.translation.trim(),
        (params.transcription ?? '').trim(),
        (params.exampleSentence ?? '').trim(),
        (params.grammarNote ?? '').trim(),
        now,
        now
      );

    const created = await this.findByIdForUser(Number(info.lastInsertRowid), params.userId);
    if (!created) {
      throw new Error('Ошибка создания записи словаря');
    }
    return created;
  },

  async updateEntry(
    entryId: number,
    userId: number,
    updates: {
      kind?: ItemKind;
      term?: string;
      translation?: string;
      transcription?: string;
      exampleSentence?: string;
      grammarNote?: string;
    }
  ): Promise<DictionaryEntry | null> {
    const db = getDatabase();
    const current = await this.findByIdForUser(entryId, userId);
    if (!current) return null;

    db.prepare(`
      UPDATE dictionary_entries
      SET kind = ?,
          term = ?,
          translation = ?,
          transcription = ?,
          example_sentence = ?,
          grammar_note = ?
      WHERE id = ? AND user_id = ?
    `).run(
      updates.kind ?? current.kind,
      updates.term !== undefined ? updates.term.trim() : current.term,
      updates.translation !== undefined ? updates.translation.trim() : current.translation,
      updates.transcription !== undefined ? updates.transcription.trim() : current.transcription,
      updates.exampleSentence !== undefined
        ? updates.exampleSentence.trim()
        : current.exampleSentence,
      updates.grammarNote !== undefined ? updates.grammarNote.trim() : current.grammarNote,
      entryId,
      userId
    );

    return this.findByIdForUser(entryId, userId);
  },

  async updateSm2State(
    entryId: number,
    userId: number,
    state: {
      repetitions: number;
      intervalDays: number;
      easeFactor: number;
      masteryLevel: number;
      nextReviewAt: string;
    }
  ): Promise<DictionaryEntry | null> {
    const db = getDatabase();
    db.prepare(`
      UPDATE dictionary_entries
      SET repetitions = ?,
          interval_days = ?,
          ease_factor = ?,
          mastery_level = ?,
          next_review_at = ?
      WHERE id = ? AND user_id = ?
    `).run(
      state.repetitions,
      state.intervalDays,
      state.easeFactor,
      state.masteryLevel,
      state.nextReviewAt,
      entryId,
      userId
    );
    return this.findByIdForUser(entryId, userId);
  },

  async deleteEntry(entryId: number, userId: number): Promise<boolean> {
    const db = getDatabase();
    const res = db
      .prepare('DELETE FROM dictionary_entries WHERE id = ? AND user_id = ?')
      .run(entryId, userId);
    return Number(res.changes) > 0;
  },

  async listCatalog(language?: LanguageCode): Promise<CuratedCatalogItem[]> {
    const db = getDatabase();
    const rows = language
      ? (db
          .prepare(
            `SELECT * FROM curated_catalog WHERE language = ? ORDER BY ${LEVEL_SORT_SQL}, kind DESC, topic ASC, id ASC`
          )
          .all(language) as unknown as RawCatalogRow[])
      : (db
          .prepare(
            `SELECT * FROM curated_catalog ORDER BY language ASC, ${LEVEL_SORT_SQL}, kind DESC, id ASC`
          )
          .all() as unknown as RawCatalogRow[]);
    return rows.map(mapCatalog);
  },

  async listCatalogFiltered(filter: {
    language: LanguageCode;
    kind?: ItemKind;
    level?: CatalogLevel;
    topic?: string;
  }): Promise<CuratedCatalogItem[]> {
    const db = getDatabase();
    let sql = 'SELECT * FROM curated_catalog WHERE language = ?';
    const params: Array<string | number> = [filter.language];
    if (filter.kind) {
      sql += ' AND kind = ?';
      params.push(filter.kind);
    }
    if (filter.level) {
      sql += ' AND level = ?';
      params.push(filter.level);
    }
    if (filter.topic) {
      sql += ' AND topic = ?';
      params.push(filter.topic);
    }
    sql += ` ORDER BY ${LEVEL_SORT_SQL}, kind DESC, id ASC`;
    const rows = db.prepare(sql).all(...params) as unknown as RawCatalogRow[];
    return rows.map(mapCatalog);
  },

  async listCatalogTopics(language?: LanguageCode): Promise<string[]> {
    const db = getDatabase();
    const rows = language
      ? (db
          .prepare('SELECT DISTINCT topic FROM curated_catalog WHERE language = ? ORDER BY topic ASC')
          .all(language) as Array<{ topic: string }>)
      : (db
          .prepare('SELECT DISTINCT topic FROM curated_catalog ORDER BY topic ASC')
          .all() as Array<{ topic: string }>);
    return rows.map((r) => r.topic || 'Общая лексика');
  },

  async listCatalogPaged(filter: {
    language?: LanguageCode;
    kind?: ItemKind;
    level?: CatalogLevel;
    topic?: string;
    search?: string;
    page: number;
    pageSize: number;
  }): Promise<{ items: CuratedCatalogItem[]; total: number }> {
    const db = getDatabase();
    const conditions: string[] = [];
    const params: Array<string | number> = [];

    if (filter.language) {
      conditions.push('language = ?');
      params.push(filter.language);
    }
    if (filter.kind) {
      conditions.push('kind = ?');
      params.push(filter.kind);
    }
    if (filter.level) {
      conditions.push('level = ?');
      params.push(filter.level);
    }
    if (filter.topic) {
      conditions.push('topic = ?');
      params.push(filter.topic);
    }
    if (filter.search) {
      const pattern = `%${filter.search.trim().toLowerCase()}%`;
      conditions.push(
        '(lower(term) LIKE ? OR lower(translation) LIKE ? OR lower(topic) LIKE ?)'
      );
      params.push(pattern, pattern, pattern);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const countRow = db
      .prepare(`SELECT COUNT(*) as cnt FROM curated_catalog ${whereSql}`)
      .get(...params) as { cnt: number };

    const offset = (filter.page - 1) * filter.pageSize;
    const rows = db
      .prepare(
        `SELECT * FROM curated_catalog ${whereSql} ORDER BY ${LEVEL_SORT_SQL}, kind DESC, topic ASC, id ASC LIMIT ? OFFSET ?`
      )
      .all(...params, filter.pageSize, offset) as unknown as RawCatalogRow[];

    return {
      items: rows.map(mapCatalog),
      total: Number(countRow.cnt),
    };
  },

  async findCatalogItemById(catalogId: number): Promise<CuratedCatalogItem | null> {
    const db = getDatabase();
    const row = db
      .prepare('SELECT * FROM curated_catalog WHERE id = ?')
      .get(catalogId) as RawCatalogRow | undefined;
    return row ? mapCatalog(row) : null;
  },

  async existsCatalogItem(
    language: LanguageCode,
    term: string,
    excludeId?: number
  ): Promise<boolean> {
    const db = getDatabase();
    const row = excludeId
      ? db
          .prepare(
            'SELECT id FROM curated_catalog WHERE language = ? AND lower(term) = ? AND id != ? LIMIT 1'
          )
          .get(language, term.trim().toLowerCase(), excludeId)
      : db
          .prepare('SELECT id FROM curated_catalog WHERE language = ? AND lower(term) = ? LIMIT 1')
          .get(language, term.trim().toLowerCase());
    return Boolean(row);
  },

  async createCatalogItem(params: {
    language: LanguageCode;
    kind: ItemKind;
    level: CatalogLevel;
    topic?: string;
    term: string;
    translation: string;
    transcription?: string;
    exampleSentence?: string;
    grammarNote?: string;
  }): Promise<CuratedCatalogItem> {
    const db = getDatabase();
    const info = db
      .prepare(`
        INSERT INTO curated_catalog
          (language, kind, level, topic, term, translation, transcription, example_sentence, grammar_note)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        params.language,
        params.kind,
        params.level,
        (params.topic ?? 'Общая лексика').trim() || 'Общая лексика',
        params.term.trim(),
        params.translation.trim(),
        (params.transcription ?? '').trim(),
        (params.exampleSentence ?? '').trim(),
        (params.grammarNote ?? '').trim()
      );
    const created = await this.findCatalogItemById(Number(info.lastInsertRowid));
    if (!created) {
      throw new Error('Ошибка создания карточки каталога');
    }
    return created;
  },

  async updateCatalogItem(
    catalogId: number,
    updates: {
      language?: LanguageCode;
      kind?: ItemKind;
      level?: CatalogLevel;
      topic?: string;
      term?: string;
      translation?: string;
      transcription?: string;
      exampleSentence?: string;
      grammarNote?: string;
    }
  ): Promise<CuratedCatalogItem | null> {
    const db = getDatabase();
    const current = await this.findCatalogItemById(catalogId);
    if (!current) return null;

    db.prepare(`
      UPDATE curated_catalog
      SET language = ?,
          kind = ?,
          level = ?,
          topic = ?,
          term = ?,
          translation = ?,
          transcription = ?,
          example_sentence = ?,
          grammar_note = ?
      WHERE id = ?
    `).run(
      updates.language ?? current.language,
      updates.kind ?? current.kind,
      updates.level ?? current.level,
      updates.topic !== undefined ? updates.topic.trim() || 'Общая лексика' : current.topic,
      updates.term !== undefined ? updates.term.trim() : current.term,
      updates.translation !== undefined ? updates.translation.trim() : current.translation,
      updates.transcription !== undefined ? updates.transcription.trim() : current.transcription,
      updates.exampleSentence !== undefined
        ? updates.exampleSentence.trim()
        : current.exampleSentence,
      updates.grammarNote !== undefined ? updates.grammarNote.trim() : current.grammarNote,
      catalogId
    );

    return this.findCatalogItemById(catalogId);
  },

  async deleteCatalogItem(catalogId: number): Promise<boolean> {
    const db = getDatabase();
    const res = db.prepare('DELETE FROM curated_catalog WHERE id = ?').run(catalogId);
    return Number(res.changes) > 0;
  },

  async insertEntriesBatch(
    userId: number,
    items: Array<{
      language: LanguageCode;
      kind: ItemKind;
      term: string;
      translation: string;
      transcription?: string;
      exampleSentence?: string;
      grammarNote?: string;
    }>
  ): Promise<{ addedCount: number; skippedCount: number }> {
    const db = getDatabase();
    const now = new Date().toISOString();
    const existsStmt = db.prepare(
      'SELECT 1 FROM dictionary_entries WHERE user_id = ? AND language = ? AND lower(term) = ? LIMIT 1'
    );
    const insertStmt = db.prepare(`
      INSERT INTO dictionary_entries
        (user_id, language, kind, term, translation, transcription, example_sentence, grammar_note, mastery_level, repetitions, interval_days, ease_factor, next_review_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 2.5, ?, ?)
    `);

    let addedCount = 0;
    let skippedCount = 0;

    db.exec('BEGIN TRANSACTION;');
    try {
      for (const item of items) {
        const cleanTerm = item.term.trim();
        const exists = existsStmt.get(userId, item.language, cleanTerm.toLowerCase());
        if (exists) {
          skippedCount += 1;
          continue;
        }
        insertStmt.run(
          userId,
          item.language,
          item.kind,
          cleanTerm,
          item.translation.trim(),
          (item.transcription ?? '').trim(),
          (item.exampleSentence ?? '').trim(),
          (item.grammarNote ?? '').trim(),
          now,
          now
        );
        addedCount += 1;
      }
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }

    return { addedCount, skippedCount };
  },

  async insertCatalogBatch(
    items: Array<{
      language: LanguageCode;
      kind: ItemKind;
      level: CatalogLevel;
      topic: string;
      term: string;
      translation: string;
      transcription?: string;
      exampleSentence?: string;
      grammarNote?: string;
    }>
  ): Promise<{ addedCount: number; skippedCount: number }> {
    const db = getDatabase();
    const existsStmt = db.prepare(
      'SELECT 1 FROM curated_catalog WHERE language = ? AND lower(term) = ? LIMIT 1'
    );
    const insertStmt = db.prepare(`
      INSERT INTO curated_catalog
        (language, kind, level, topic, term, translation, transcription, example_sentence, grammar_note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let addedCount = 0;
    let skippedCount = 0;

    db.exec('BEGIN TRANSACTION;');
    try {
      for (const item of items) {
        const cleanTerm = item.term.trim();
        const exists = existsStmt.get(item.language, cleanTerm.toLowerCase());
        if (exists) {
          skippedCount += 1;
          continue;
        }
        insertStmt.run(
          item.language,
          item.kind,
          item.level,
          item.topic.trim() || 'Импорт',
          cleanTerm,
          item.translation.trim(),
          (item.transcription ?? '').trim(),
          (item.exampleSentence ?? '').trim(),
          (item.grammarNote ?? '').trim()
        );
        addedCount += 1;
      }
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }

    return { addedCount, skippedCount };
  },
};
