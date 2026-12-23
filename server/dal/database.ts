/**
 * Модуль инициализации слоя доступа к данным (DAL) на базе встроенного SQLite (node:sqlite).
 * Обеспечивает создание реляционной схемы, индексов, асинхронное хеширование паролей
 * и идемпотентное наполнение полного каталога английского языка (A1–C1, 1 600 карточек).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ENGLISH_CATALOG_SEED } from './englishCatalogData';

let dbInstance: DatabaseSync | null = null;
let initPromise: Promise<DatabaseSync> | null = null;

/**
 * Асинхронно хеширует пароль алгоритмом scrypt с криптографически стойкой солью,
 * не блокируя event loop Node.js.
 */
export function hashPasswordAsync(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

/**
 * Асинхронно проверяет пароль по сохранённому хешу формата `salt:derivedKeyHex`
 * с защитой от timing-атак через crypto.timingSafeEqual.
 */
export function verifyPasswordAsync(password: string, storedHash: string): Promise<boolean> {
  return new Promise((resolve) => {
    const parts = storedHash.split(':');
    if (parts.length !== 2) {
      resolve(false);
      return;
    }
    const [salt, keyHex] = parts;
    const expected = Buffer.from(keyHex, 'hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err || expected.length !== derivedKey.length) {
        resolve(false);
        return;
      }
      resolve(crypto.timingSafeEqual(expected, derivedKey));
    });
  });
}

/**
 * Открывает (или возвращает существующее) подключение к SQLite и гарантирует наличие схемы.
 */
export function getDatabase(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  const configuredPath = process.env.DB_PATH?.trim() || './data/lexiforge.db';
  const resolvedPath = path.resolve(process.cwd(), configuredPath);
  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

  const db = new DatabaseSync(resolvedPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  initializeSchema(db);
  dbInstance = db;
  return db;
}

/**
 * Полная асинхронная инициализация БД: схема, 1 600 карточек английского каталога (A1–C1),
 * настройка администратора из окружения и реалистичное наполнение демо-аккаунтов.
 */
export async function initDatabase(): Promise<DatabaseSync> {
  if (initPromise) {
    return initPromise;
  }
  initPromise = (async () => {
    const db = getDatabase();
    await seedInitialDataAsync(db);
    return db;
  })();
  return initPromise;
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      target_language TEXT NOT NULL DEFAULT 'en',
      native_language TEXT NOT NULL DEFAULT 'Русский',
      bio TEXT NOT NULL DEFAULT '',
      daily_goal INTEGER NOT NULL DEFAULT 60,
      xp INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 1,
      is_blocked INTEGER NOT NULL DEFAULT 0,
      email_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      last_active_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS curated_catalog (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      language TEXT NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('word', 'grammar')),
      level TEXT NOT NULL,
      topic TEXT NOT NULL DEFAULT 'Общая лексика',
      term TEXT NOT NULL,
      translation TEXT NOT NULL,
      transcription TEXT NOT NULL DEFAULT '',
      example_sentence TEXT NOT NULL DEFAULT '',
      grammar_note TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_catalog_lang_term
      ON curated_catalog(language, term);

    CREATE TABLE IF NOT EXISTS dictionary_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      language TEXT NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('word', 'grammar')),
      term TEXT NOT NULL,
      translation TEXT NOT NULL,
      transcription TEXT NOT NULL DEFAULT '',
      example_sentence TEXT NOT NULL DEFAULT '',
      grammar_note TEXT NOT NULL DEFAULT '',
      mastery_level INTEGER NOT NULL DEFAULT 0,
      repetitions INTEGER NOT NULL DEFAULT 0,
      interval_days INTEGER NOT NULL DEFAULT 0,
      ease_factor REAL NOT NULL DEFAULT 2.5,
      next_review_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_dict_user_lang
      ON dictionary_entries(user_id, language);

    CREATE TABLE IF NOT EXISTS exercise_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      language TEXT NOT NULL,
      mode TEXT NOT NULL,
      total_items INTEGER NOT NULL,
      correct_items INTEGER NOT NULL,
      accuracy INTEGER NOT NULL,
      xp_earned INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user_date
      ON exercise_sessions(user_id, created_at);

    CREATE TABLE IF NOT EXISTS ai_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      preset TEXT NOT NULL CHECK(preset IN ('study', 'review')),
      language TEXT NOT NULL,
      sender TEXT NOT NULL CHECK(sender IN ('user', 'assistant')),
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS friendships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      requester_id INTEGER NOT NULL,
      addressee_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'declined')),
      created_at TEXT NOT NULL,
      UNIQUE(requester_id, addressee_id),
      FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (addressee_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS verification_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      code_hash TEXT NOT NULL,
      purpose TEXT NOT NULL CHECK(purpose IN ('verify_email', 'reset_password')),
      expires_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      consumed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_verification_user_purpose
      ON verification_codes(user_id, purpose, created_at);
  `);

  // Идемпотентная миграция для существующих БД: добавление колонки topic в curated_catalog
  const catalogCols = db.prepare('PRAGMA table_info(curated_catalog)').all() as Array<{
    name: string;
  }>;
  if (!catalogCols.some((c) => c.name === 'topic')) {
    db.exec(
      "ALTER TABLE curated_catalog ADD COLUMN topic TEXT NOT NULL DEFAULT 'Общая лексика';"
    );
  }
  db.exec(
    'CREATE INDEX IF NOT EXISTS idx_catalog_lang_level_topic ON curated_catalog(language, level, topic);'
  );

  // Идемпотентная миграция для существующих БД: флаг подтверждения email
  const userCols = db.prepare('PRAGMA table_info(users)').all() as Array<{
    name: string;
  }>;
  if (!userCols.some((c) => c.name === 'email_verified')) {
    db.exec('ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 1;');
  }
}

async function seedInitialDataAsync(db: DatabaseSync): Promise<void> {
  // 1. Удаляем старые неполные заглушки для языков в режиме «Только для самостоятельного добавления»
  // (кураторский каталог поддерживается полностью для английского языка — A1–C1, 1 600 карточек).
  db.prepare("DELETE FROM curated_catalog WHERE language != 'en'").run();

  // 2. Идемпотентное наполнение и синхронизация полного английского каталога (1 500 слов + 100 конструкций)
  const findCatalogStmt = db.prepare(
    'SELECT id FROM curated_catalog WHERE language = ? AND lower(term) = ? LIMIT 1'
  );
  const insertCatalogStmt = db.prepare(`
    INSERT INTO curated_catalog
      (language, kind, level, term, translation, transcription, example_sentence, grammar_note, topic)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateCatalogStmt = db.prepare(`
    UPDATE curated_catalog
    SET kind = ?, level = ?, translation = ?, transcription = ?, example_sentence = ?, grammar_note = ?, topic = ?
    WHERE id = ?
  `);

  db.exec('BEGIN TRANSACTION;');
  try {
    for (const item of ENGLISH_CATALOG_SEED) {
      const found = findCatalogStmt.get(item[0], item[3].trim().toLowerCase()) as
        | { id: number }
        | undefined;
      if (!found) {
        insertCatalogStmt.run(...item);
      } else {
        updateCatalogStmt.run(item[1], item[2], item[4], item[5], item[6], item[7], item[8], found.id);
      }
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  // 3. Настройка первичного администратора из переменной окружения (если задана)
  const envAdminPass = process.env.ADMIN_PASSWORD?.trim();
  if (envAdminPass) {
    const existingAdmin = db
      .prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
      .get() as { id: number } | undefined;
    const nowIso = new Date().toISOString();
    const adminHash = await hashPasswordAsync(envAdminPass);
    if (!existingAdmin) {
      db.prepare(`
        INSERT INTO users (username, email, password_hash, display_name, role, target_language, bio, daily_goal, xp, streak_days, created_at, last_active_at)
        VALUES (?, ?, ?, ?, 'admin', 'en', ?, 80, 420, 7, ?, ?)
      `).run(
        'admin',
        'admin@lexiforge.local',
        adminHash,
        'Администратор платформы',
        'Куратор учебного пространства, каталога и аналитики.',
        nowIso,
        nowIso
      );
    } else {
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
        adminHash,
        existingAdmin.id
      );
    }
  }

  // 4. Начальное наполнение учебных аккаунтов (если пользователей ещё нет или только admin)
  const now = new Date();
  const dMinus = (days: number) =>
    new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
  const futureDue = new Date(now.getTime() + 4 * 86400000).toISOString();
  const pastDue = dMinus(1);

  const usersCountRow = db
    .prepare('SELECT COUNT(*) as cnt FROM users')
    .get() as { cnt: number };

  const demoPassword = process.env.DEMO_USER_PASSWORD?.trim();
  if ((usersCountRow.cnt === 0 || usersCountRow.cnt === 1) && demoPassword) {
    const demoPassHash = await hashPasswordAsync(demoPassword);

    const insertUser = db.prepare(`
      INSERT OR IGNORE INTO users
        (username, email, password_hash, display_name, role, target_language, bio, daily_goal, xp, streak_days, email_verified, created_at, last_active_at)
      VALUES (?, ?, ?, ?, 'user', ?, ?, ?, ?, ?, 1, ?, ?)
    `);

    insertUser.run(
      'nikita',
      'nikita@student.edu',
      demoPassHash,
      'Никита Смотрицкий',
      'en',
      'Студент 4 курса ПИ, готовлю лексику к техническому интервью и диплому.',
      90,
      340,
      6,
      dMinus(14),
      now.toISOString()
    );
    insertUser.run(
      'elena',
      'elena@student.edu',
      demoPassHash,
      'Елена Волкова',
      'de',
      'Изучаю немецкий B1 самостоятельно и готовлюсь к стажировке.',
      60,
      280,
      4,
      dMinus(10),
      dMinus(0)
    );
    insertUser.run(
      'marcus',
      'marcus@student.edu',
      demoPassHash,
      'Максим Орлов',
      'es',
      'Практикую испанский каждый вечер: веду личный словарь и прохожу квизы.',
      60,
      195,
      3,
      dMinus(8),
      dMinus(1)
    );
  }

  // 5. Идемпотентное наполнение личных словарей и сессий для демо-учеников
  // (выполняется независимо от количества пользователей, чтобы существующие БД также обновились)
  const insertWord = db.prepare(`
    INSERT INTO dictionary_entries
      (user_id, language, kind, term, translation, transcription, example_sentence, grammar_note, mastery_level, repetitions, interval_days, ease_factor, next_review_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertSession = db.prepare(`
    INSERT INTO exercise_sessions (user_id, language, mode, total_items, correct_items, accuracy, xp_earned, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const countWordsStmt = db.prepare(
    'SELECT COUNT(*) as cnt FROM dictionary_entries WHERE user_id = ?'
  );
  const countSessionsStmt = db.prepare(
    'SELECT COUNT(*) as cnt FROM exercise_sessions WHERE user_id = ?'
  );
  const findUserStmt = db.prepare('SELECT id FROM users WHERE username = ? LIMIT 1');

  const nikitaRow = findUserStmt.get('nikita') as { id: number } | undefined;
  const elenaRow = findUserStmt.get('elena') as { id: number } | undefined;
  const marcusRow = findUserStmt.get('marcus') as { id: number } | undefined;

  if (nikitaRow) {
    if ((countWordsStmt.get(nikitaRow.id) as { cnt: number }).cnt === 0) {
      insertWord.run(nikitaRow.id, 'en', 'word', 'resilient', 'устойчивый, гибкий', '[rɪˈzɪl.i.ənt]', 'Distributed services must remain resilient under load.', 'Прилагательное; предлог to.', 4, 3, 6, 2.5, futureDue, dMinus(7));
      insertWord.run(nikitaRow.id, 'en', 'word', 'inevitable', 'неизбежный', '[ɪnˈev.ɪ.tə.bəl]', 'Refactoring became inevitable as traffic grew.', 'Прилагательное.', 2, 1, 1, 2.5, pastDue, dMinus(5));
      insertWord.run(nikitaRow.id, 'en', 'word', 'prerequisite', 'предпосылка, обязательное условие', '[ˌpriːˈrek.wɪ.zɪt]', 'Linear algebra is a prerequisite for ML.', 'Существительное; предлог for.', 1, 0, 1, 2.4, pastDue, dMinus(4));
      insertWord.run(nikitaRow.id, 'en', 'word', 'streamline', 'оптимизировать, упрощать', '[ˈstriːm.laɪn]', 'Docker helps streamline deployments.', 'Правильный глагол.', 3, 2, 6, 2.6, futureDue, dMinus(3));
      insertWord.run(nikitaRow.id, 'en', 'word', 'accomplish', 'выполнять, достигать', '[əˈkʌm.plɪʃ]', 'We accomplished the milestone ahead of schedule.', 'Глагол; синоним — achieve.', 2, 1, 1, 2.5, pastDue, dMinus(2));
      insertWord.run(nikitaRow.id, 'en', 'word', 'maintain', 'поддерживать, сопровождать', '[meɪnˈteɪn]', 'Clean architecture is easier to maintain.', 'Правильный глагол.', 3, 2, 6, 2.5, futureDue, dMinus(2));
      insertWord.run(nikitaRow.id, 'en', 'grammar', 'Present Perfect vs Past Simple', 'Действие с результатом сейчас vs завершённое в прошлом', 'have/has + V3', 'I have deployed the service yesterday (ошибка) / I deployed it yesterday.', 'Не ставьте Present Perfect с точным временем в прошлом.', 2, 1, 1, 2.5, pastDue, dMinus(3));
      insertWord.run(nikitaRow.id, 'en', 'grammar', 'If we had more time we would test everything', 'Если бы у нас было больше времени, мы бы протестировали всё', 'Second Conditional', 'If we had more time, we would test everything.', 'If + Past Simple, would + V1', 1, 0, 1, 2.5, pastDue, dMinus(2));
    }
    if ((countSessionsStmt.get(nikitaRow.id) as { cnt: number }).cnt === 0) {
      insertSession.run(nikitaRow.id, 'en', 'quiz', 5, 4, 80, 61, dMinus(4));
      insertSession.run(nikitaRow.id, 'en', 'flashcards', 6, 5, 83, 65, dMinus(3));
      insertSession.run(nikitaRow.id, 'en', 'typing', 5, 5, 100, 125, dMinus(1));
      insertSession.run(nikitaRow.id, 'en', 'grammar', 4, 4, 100, 89, dMinus(0));
    }
  }

  if (elenaRow) {
    if ((countWordsStmt.get(elenaRow.id) as { cnt: number }).cnt === 0) {
      insertWord.run(elenaRow.id, 'de', 'word', 'die Zuverlässigkeit', 'надёжность', '[ˈtsuːfɛɐ̯lɛsɪçkaɪ̯t]', 'Die Zuverlässigkeit der Software ist wichtig.', 'Женский род (die); добавлено вручную.', 3, 2, 6, 2.5, futureDue, dMinus(6));
      insertWord.run(elenaRow.id, 'de', 'word', 'ermöglichen', 'делать возможным', '[ɛɐ̯ˈmøːklɪçn̩]', 'Docker ermöglicht portables Ausführen.', 'Требует Akkusativ.', 2, 1, 1, 2.5, pastDue, dMinus(5));
      insertWord.run(elenaRow.id, 'de', 'word', 'der Fortschritt', 'прогресс, достижение', '[ˈfɔʁtʃʁɪt]', 'Wir machen jeden Tag Fortschritte.', 'Мужской род (der).', 3, 2, 6, 2.6, futureDue, dMinus(4));
      insertWord.run(elenaRow.id, 'de', 'word', 'unabhängig', 'независимый', '[ˈʊnʔapˌhɛŋɪç]', 'Die Module arbeiten unabhängig voneinander.', 'Предлог von + Dativ.', 1, 0, 1, 2.4, pastDue, dMinus(3));
      insertWord.run(elenaRow.id, 'de', 'word', 'übertragen', 'передавать, переносить', '[yːbɐˈtʁaːɡn̩]', 'Daten werden verschlüsselt übertragen.', 'Сильный глагол.', 2, 1, 1, 2.5, pastDue, dMinus(2));
      insertWord.run(elenaRow.id, 'de', 'grammar', 'Nebensatz mit weil', 'Придаточное причины (глагол в конце)', '..., weil + Subjekt + ... + Verb', 'Ich lerne täglich, weil Übung den Meister macht.', 'После weil спрягаемый глагол уходит в конец.', 2, 1, 1, 2.5, pastDue, dMinus(1));
    }
    if ((countSessionsStmt.get(elenaRow.id) as { cnt: number }).cnt === 0) {
      insertSession.run(elenaRow.id, 'de', 'flashcards', 5, 4, 80, 62, dMinus(5));
      insertSession.run(elenaRow.id, 'de', 'quiz', 6, 5, 83, 88, dMinus(2));
      insertSession.run(elenaRow.id, 'de', 'grammar', 4, 4, 100, 96, dMinus(0));
    }
  }

  if (marcusRow) {
    if ((countWordsStmt.get(marcusRow.id) as { cnt: number }).cnt === 0) {
      insertWord.run(marcusRow.id, 'es', 'word', 'desarrollar', 'разрабатывать, развивать', '[desaˈroʎaɾ]', 'Vamos a desarrollar un proyecto en equipo.', 'Глагол I спряжения (-ar).', 3, 2, 6, 2.5, futureDue, dMinus(6));
      insertWord.run(marcusRow.id, 'es', 'word', 'imprescindible', 'незаменимый, обязательный', '[impɾesθinˈdible]', 'La práctica diaria es imprescindible.', 'Не изменяется по родам.', 2, 1, 1, 2.5, pastDue, dMinus(5));
      insertWord.run(marcusRow.id, 'es', 'word', 'el aprendizaje', 'обучение, усвоение', '[apɾendiˈθaxe]', 'El aprendizaje espaciado funciona bien.', 'Мужской род (el).', 2, 1, 1, 2.5, pastDue, dMinus(4));
      insertWord.run(marcusRow.id, 'es', 'word', 'la constancia', 'постоянство, упорство', '[la konsˈtanθja]', 'La constancia ayuda a mejorar rápido.', 'Женский род (la).', 1, 0, 1, 2.4, pastDue, dMinus(3));
      insertWord.run(marcusRow.id, 'es', 'word', 'repasar', 'повторять (материал)', '[repaˈsaɾ]', 'Prefiero repasar tarjetas por la mañana.', 'Правильный глагол (-ar).', 3, 2, 6, 2.6, futureDue, dMinus(2));
      insertWord.run(marcusRow.id, 'es', 'grammar', 'Por vs Para', 'Причина/способ vs цель/адресат', 'por / para', 'Estudio español para viajar; gracias por tu ayuda.', 'Para — цель и направление; por — причина и обмен.', 1, 0, 1, 2.5, pastDue, dMinus(1));
    }
    if ((countSessionsStmt.get(marcusRow.id) as { cnt: number }).cnt === 0) {
      insertSession.run(marcusRow.id, 'es', 'quiz', 5, 4, 80, 68, dMinus(3));
      insertSession.run(marcusRow.id, 'es', 'flashcards', 6, 5, 83, 74, dMinus(1));
    }
  }

  // Дружеские связи для демонстрации
  if (nikitaRow && elenaRow) {
    db.prepare(`
      INSERT OR IGNORE INTO friendships (requester_id, addressee_id, status, created_at)
      VALUES (?, ?, 'accepted', ?)
    `).run(nikitaRow.id, elenaRow.id, dMinus(5));
  }
  if (nikitaRow && marcusRow) {
    db.prepare(`
      INSERT OR IGNORE INTO friendships (requester_id, addressee_id, status, created_at)
      VALUES (?, ?, 'pending', ?)
    `).run(marcusRow.id, nikitaRow.id, dMinus(1));
  }
}
