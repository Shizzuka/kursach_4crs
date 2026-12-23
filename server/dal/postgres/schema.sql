-- Схема PostgreSQL 16 для промышленного развёртывания LexiForge (docker-compose.prod.yml).
-- Полный эквивалент всех семи таблиц и индексов встроенной БД SQLite.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  role VARCHAR(16) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  target_language VARCHAR(8) NOT NULL DEFAULT 'en',
  native_language VARCHAR(60) NOT NULL DEFAULT 'Русский',
  bio TEXT NOT NULL DEFAULT '',
  daily_goal INTEGER NOT NULL DEFAULT 60,
  xp INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 1,
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS curated_catalog (
  id SERIAL PRIMARY KEY,
  language VARCHAR(8) NOT NULL,
  kind VARCHAR(16) NOT NULL CHECK (kind IN ('word', 'grammar')),
  level VARCHAR(4) NOT NULL,
  topic VARCHAR(120) NOT NULL DEFAULT 'Общая лексика',
  term TEXT NOT NULL,
  translation TEXT NOT NULL,
  transcription TEXT NOT NULL DEFAULT '',
  example_sentence TEXT NOT NULL DEFAULT '',
  grammar_note TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_catalog_lang_term
  ON curated_catalog (language, term);

CREATE INDEX IF NOT EXISTS idx_catalog_lang_level_topic
  ON curated_catalog (language, level, topic);

CREATE TABLE IF NOT EXISTS dictionary_entries (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  language VARCHAR(8) NOT NULL,
  kind VARCHAR(16) NOT NULL CHECK (kind IN ('word', 'grammar')),
  term TEXT NOT NULL,
  translation TEXT NOT NULL,
  transcription TEXT NOT NULL DEFAULT '',
  example_sentence TEXT NOT NULL DEFAULT '',
  grammar_note TEXT NOT NULL DEFAULT '',
  mastery_level INTEGER NOT NULL DEFAULT 0,
  repetitions INTEGER NOT NULL DEFAULT 0,
  interval_days INTEGER NOT NULL DEFAULT 0,
  ease_factor DOUBLE PRECISION NOT NULL DEFAULT 2.5,
  next_review_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dict_user_lang
  ON dictionary_entries (user_id, language);

CREATE TABLE IF NOT EXISTS exercise_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  language VARCHAR(8) NOT NULL,
  mode VARCHAR(32) NOT NULL,
  total_items INTEGER NOT NULL,
  correct_items INTEGER NOT NULL,
  accuracy INTEGER NOT NULL,
  xp_earned INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_date
  ON exercise_sessions (user_id, created_at);

CREATE TABLE IF NOT EXISTS ai_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  preset VARCHAR(16) NOT NULL CHECK (preset IN ('study', 'review')),
  language VARCHAR(8) NOT NULL,
  sender VARCHAR(16) NOT NULL CHECK (sender IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS friendships (
  id SERIAL PRIMARY KEY,
  requester_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  addressee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (requester_id, addressee_id)
);

CREATE TABLE IF NOT EXISTS verification_codes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  purpose VARCHAR(24) NOT NULL CHECK (purpose IN ('verify_email', 'reset_password')),
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  consumed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verification_user_purpose
  ON verification_codes (user_id, purpose, created_at);
