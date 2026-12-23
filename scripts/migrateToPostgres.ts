/**
 * Скрипт переноса данных из локальной SQLite БД (DB_PATH) в PostgreSQL 16 (DATABASE_URL).
 * Запуск: DATABASE_URL="postgresql://user:pass@localhost:5432/lexiforge" npm run db:migrate-pg
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Pool } from 'pg';

async function main() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.error('Ошибка: задайте переменную окружения DATABASE_URL.');
    process.exit(1);
  }

  const sqlitePath = path.resolve(process.cwd(), process.env.DB_PATH?.trim() || './data/lexiforge.db');
  if (!fs.existsSync(sqlitePath)) {
    console.error(`Файл SQLite не найден: ${sqlitePath}`);
    process.exit(1);
  }

  const schemaPath = path.resolve(process.cwd(), 'server/dal/postgres/schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');

  const sqlite = new DatabaseSync(sqlitePath, { readOnly: true });
  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query(schemaSql);

    // 1. users
    const users = sqlite.prepare('SELECT * FROM users ORDER BY id ASC').all() as Array<Record<string, unknown>>;
    for (const u of users) {
      await client.query(
        `INSERT INTO users
          (id, username, email, password_hash, display_name, role, target_language, native_language, bio, daily_goal, xp, streak_days, is_blocked, email_verified, created_at, last_active_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         ON CONFLICT (id) DO NOTHING`,
        [
          u.id, u.username, u.email, u.password_hash, u.display_name, u.role,
          u.target_language, u.native_language, u.bio, u.daily_goal, u.xp,
          u.streak_days, Boolean(u.is_blocked), Boolean(u.email_verified ?? 1),
          u.created_at, u.last_active_at,
        ]
      );
    }

    // 2. curated_catalog
    const catalog = sqlite.prepare('SELECT * FROM curated_catalog ORDER BY id ASC').all() as Array<Record<string, unknown>>;
    for (const c of catalog) {
      await client.query(
        `INSERT INTO curated_catalog
          (id, language, kind, level, topic, term, translation, transcription, example_sentence, grammar_note)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (id) DO NOTHING`,
        [c.id, c.language, c.kind, c.level, c.topic, c.term, c.translation, c.transcription, c.example_sentence, c.grammar_note]
      );
    }

    // 3. dictionary_entries
    const dict = sqlite.prepare('SELECT * FROM dictionary_entries ORDER BY id ASC').all() as Array<Record<string, unknown>>;
    for (const e of dict) {
      await client.query(
        `INSERT INTO dictionary_entries
          (id, user_id, language, kind, term, translation, transcription, example_sentence, grammar_note, mastery_level, repetitions, interval_days, ease_factor, next_review_at, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
         ON CONFLICT (id) DO NOTHING`,
        [e.id, e.user_id, e.language, e.kind, e.term, e.translation, e.transcription, e.example_sentence, e.grammar_note, e.mastery_level, e.repetitions, e.interval_days, e.ease_factor, e.next_review_at, e.created_at]
      );
    }

    // 4. exercise_sessions
    const sessions = sqlite.prepare('SELECT * FROM exercise_sessions ORDER BY id ASC').all() as Array<Record<string, unknown>>;
    for (const s of sessions) {
      await client.query(
        `INSERT INTO exercise_sessions
          (id, user_id, language, mode, total_items, correct_items, accuracy, xp_earned, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (id) DO NOTHING`,
        [s.id, s.user_id, s.language, s.mode, s.total_items, s.correct_items, s.accuracy, s.xp_earned, s.created_at]
      );
    }

    // 5. ai_messages
    const msgs = sqlite.prepare('SELECT * FROM ai_messages ORDER BY id ASC').all() as Array<Record<string, unknown>>;
    for (const m of msgs) {
      await client.query(
        `INSERT INTO ai_messages (id, user_id, preset, language, sender, content, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (id) DO NOTHING`,
        [m.id, m.user_id, m.preset, m.language, m.sender, m.content, m.created_at]
      );
    }

    // 6. friendships
    const friends = sqlite.prepare('SELECT * FROM friendships ORDER BY id ASC').all() as Array<Record<string, unknown>>;
    for (const f of friends) {
      await client.query(
        `INSERT INTO friendships (id, requester_id, addressee_id, status, created_at)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (id) DO NOTHING`,
        [f.id, f.requester_id, f.addressee_id, f.status, f.created_at]
      );
    }

    // 7. verification_codes (если таблица уже существует)
    const hasCodes = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='verification_codes'")
      .get();
    if (hasCodes) {
      const codes = sqlite
        .prepare('SELECT * FROM verification_codes ORDER BY id ASC')
        .all() as Array<Record<string, unknown>>;
      for (const vc of codes) {
        await client.query(
          `INSERT INTO verification_codes (id, user_id, code_hash, purpose, expires_at, attempts, consumed, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
           ON CONFLICT (id) DO NOTHING`,
          [vc.id, vc.user_id, vc.code_hash, vc.purpose, vc.expires_at, vc.attempts, Boolean(vc.consumed), vc.created_at]
        );
      }
    }

    // Синхронизируем SERIAL-последовательности
    for (const tbl of [
      'users',
      'curated_catalog',
      'dictionary_entries',
      'exercise_sessions',
      'ai_messages',
      'friendships',
      'verification_codes',
    ]) {
      await client.query(
        `SELECT setval(pg_get_serial_sequence($1, 'id'), COALESCE((SELECT MAX(id) FROM ${tbl}), 1))`,
        [tbl]
      );
    }

    await client.query('COMMIT');
    console.log(
      `Миграция завершена: users=${users.length}, catalog=${catalog.length}, dict=${dict.length}, sessions=${sessions.length}, ai=${msgs.length}, friends=${friends.length}`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Ошибка миграции:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
    sqlite.close();
  }
}

main();
