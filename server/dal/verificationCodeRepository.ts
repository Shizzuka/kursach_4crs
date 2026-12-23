/**
 * Репозиторий одноразовых кодов подтверждения email и сброса пароля.
 * Коды хранятся только в виде криптографического хеша (salt:sha256)
 * и проверяются через crypto.timingSafeEqual.
 */
import crypto from 'node:crypto';
import { getDatabase } from './database';

export type VerificationPurpose = 'verify_email' | 'reset_password';

export interface VerificationCodeRecord {
  id: number;
  userId: number;
  codeHash: string;
  purpose: VerificationPurpose;
  expiresAt: string;
  attempts: number;
  consumed: boolean;
  createdAt: string;
}

interface RawVerificationRow {
  id: number;
  user_id: number;
  code_hash: string;
  purpose: VerificationPurpose;
  expires_at: string;
  attempts: number;
  consumed: number;
  created_at: string;
}

export function hashVerificationCode(code: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .createHash('sha256')
    .update(`${salt}:${code.trim()}`)
    .digest('hex');
  return `${salt}:${hash}`;
}

export function verifyVerificationCodeHash(code: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualHex = crypto
    .createHash('sha256')
    .update(`${salt}:${code.trim()}`)
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = Buffer.from(actualHex, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function generateSixDigitCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

function mapRow(row: RawVerificationRow): VerificationCodeRecord {
  return {
    id: row.id,
    userId: row.user_id,
    codeHash: row.code_hash,
    purpose: row.purpose,
    expiresAt: row.expires_at,
    attempts: row.attempts,
    consumed: Boolean(row.consumed),
    createdAt: row.created_at,
  };
}

export const verificationCodeRepository = {
  async findLatest(
    userId: number,
    purpose: VerificationPurpose
  ): Promise<VerificationCodeRecord | null> {
    const db = getDatabase();
    const row = db
      .prepare(`
        SELECT * FROM verification_codes
        WHERE user_id = ? AND purpose = ?
        ORDER BY id DESC
        LIMIT 1
      `)
      .get(userId, purpose) as RawVerificationRow | undefined;
    return row ? mapRow(row) : null;
  },

  async findLatestActive(
    userId: number,
    purpose: VerificationPurpose
  ): Promise<VerificationCodeRecord | null> {
    const db = getDatabase();
    const row = db
      .prepare(`
        SELECT * FROM verification_codes
        WHERE user_id = ? AND purpose = ? AND consumed = 0
        ORDER BY id DESC
        LIMIT 1
      `)
      .get(userId, purpose) as RawVerificationRow | undefined;
    return row ? mapRow(row) : null;
  },

  async createCode(params: {
    userId: number;
    purpose: VerificationPurpose;
    code: string;
    ttlMinutes?: number;
  }): Promise<VerificationCodeRecord> {
    const db = getDatabase();
    const now = new Date();
    const expires = new Date(now.getTime() + (params.ttlMinutes ?? 15) * 60 * 1000);

    // Помечаем предыдущие неиспользованные коды этого назначения как закрытые
    db.prepare(`
      UPDATE verification_codes
      SET consumed = 1
      WHERE user_id = ? AND purpose = ? AND consumed = 0
    `).run(params.userId, params.purpose);

    const info = db
      .prepare(`
        INSERT INTO verification_codes (user_id, code_hash, purpose, expires_at, attempts, consumed, created_at)
        VALUES (?, ?, ?, ?, 0, 0, ?)
      `)
      .run(
        params.userId,
        hashVerificationCode(params.code),
        params.purpose,
        expires.toISOString(),
        now.toISOString()
      );

    const created = db
      .prepare('SELECT * FROM verification_codes WHERE id = ?')
      .get(Number(info.lastInsertRowid)) as RawVerificationRow | undefined;
    if (!created) {
      throw new Error('Не удалось создать код подтверждения');
    }
    return mapRow(created);
  },

  async incrementAttempts(id: number): Promise<void> {
    const db = getDatabase();
    db.prepare('UPDATE verification_codes SET attempts = attempts + 1 WHERE id = ?').run(id);
  },

  async markConsumed(id: number): Promise<void> {
    const db = getDatabase();
    db.prepare('UPDATE verification_codes SET consumed = 1 WHERE id = ?').run(id);
  },
};
