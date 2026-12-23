/**
 * Сервис аутентификации, профилей и управления сессиями (бизнес-логика).
 * Обеспечивает регистрацию, асинхронную проверку паролей через scrypt и выпуск HMAC-токенов.
 */
import crypto from 'node:crypto';
import type { LanguageCode, PublicUser } from '../../src/shared/types';
import { SUPPORTED_LANGUAGES } from '../../src/shared/gamification';
import { hashPasswordAsync, verifyPasswordAsync } from '../dal/database';
import { dictionaryRepository } from '../dal/dictionaryRepository';
import { toPublicUser, userRepository } from '../dal/userRepository';
import {
  generateSixDigitCode,
  verificationCodeRepository,
  verifyVerificationCodeHash,
} from '../dal/verificationCodeRepository';
import { emailService } from './emailService';

const configuredSecret = process.env.SESSION_SECRET?.trim();
if (!configuredSecret && process.env.NODE_ENV === 'production') {
  console.warn(
    '[LexiForge] SESSION_SECRET не задан в production-окружении. При перезапуске сервера активные сессии будут сброшены.'
  );
}
const SESSION_SECRET = configuredSecret || crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface TokenPayload {
  uid: number;
  role: 'user' | 'admin';
  exp: number;
}

export function signAuthToken(user: PublicUser): string {
  const payload: TokenPayload = {
    uid: user.id,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifyAuthTokenSignature(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload.uid || !payload.exp || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export class ServiceError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function isValidLanguage(code: string): code is LanguageCode {
  return SUPPORTED_LANGUAGES.some((l) => l.code === code);
}

export const authService = {
  async getBootstrapStatus(): Promise<{ needsAdminSetup: boolean }> {
    const hasAdmin = await userRepository.hasAnyAdmin();
    return { needsAdminSetup: !hasAdmin };
  },

  async getPublicUserById(userId: number): Promise<PublicUser | null> {
    const record = await userRepository.findById(userId);
    return record ? toPublicUser(record) : null;
  },

  async updateProfile(
    userId: number,
    payload: {
      displayName?: unknown;
      targetLanguage?: unknown;
      nativeLanguage?: unknown;
      bio?: unknown;
      dailyGoal?: unknown;
    }
  ): Promise<PublicUser> {
    const updates: {
      displayName?: string;
      targetLanguage?: LanguageCode;
      nativeLanguage?: string;
      bio?: string;
      dailyGoal?: number;
    } = {};

    if (payload.displayName !== undefined) {
      const value = String(payload.displayName).trim();
      if (value.length < 1 || value.length > 80) {
        throw new ServiceError('Имя должно содержать от 1 до 80 символов');
      }
      updates.displayName = value;
    }

    if (payload.targetLanguage !== undefined) {
      const value = String(payload.targetLanguage).trim();
      if (!isValidLanguage(value)) {
        throw new ServiceError('Выбран неподдерживаемый изучаемый язык');
      }
      updates.targetLanguage = value;
    }

    if (payload.nativeLanguage !== undefined) {
      const value = String(payload.nativeLanguage).trim();
      if (value.length < 1 || value.length > 40) {
        throw new ServiceError('Родной язык должен содержать от 1 до 40 символов');
      }
      updates.nativeLanguage = value;
    }

    if (payload.bio !== undefined) {
      const value = String(payload.bio).trim();
      if (value.length > 400) {
        throw new ServiceError('Описание профиля не должно превышать 400 символов');
      }
      updates.bio = value;
    }

    if (payload.dailyGoal !== undefined) {
      const goal = Number(payload.dailyGoal);
      if (!Number.isInteger(goal) || goal < 10 || goal > 500) {
        throw new ServiceError('Дневная цель должна быть целым числом от 10 до 500 XP');
      }
      updates.dailyGoal = goal;
    }

    const updated = await userRepository.updateProfile(userId, updates);
    if (!updated) {
      throw new ServiceError('Пользователь не найден', 404);
    }
    return updated;
  },

  async bootstrapFirstAdmin(params: {
    username: string;
    email: string;
    password: string;
    displayName: string;
  }): Promise<{ user: PublicUser; token: string }> {
    if (process.env.ADMIN_PASSWORD?.trim()) {
      throw new ServiceError('Администратор уже создан', 403);
    }
    const hasAdmin = await userRepository.hasAnyAdmin();
    if (hasAdmin) {
      throw new ServiceError('Администратор уже зарегистрирован в системе', 403);
    }

    const username = params.username?.trim();
    const email = params.email?.trim();
    const password = params.password ?? '';
    const displayName = params.displayName?.trim() || 'Администратор';

    if (!username || username.length < 3 || username.length > 40) {
      throw new ServiceError('Логин администратора должен содержать от 3 до 40 символов');
    }
    if (!email || !email.includes('@')) {
      throw new ServiceError('Укажите корректный email');
    }
    if (password.length < 6) {
      throw new ServiceError('Пароль должен содержать минимум 6 символов');
    }

    const existing =
      (await userRepository.findByLogin(email)) || (await userRepository.findByLogin(username));
    if (existing) {
      throw new ServiceError('Пользователь с таким логином или email уже существует', 409);
    }

    const user = await userRepository.createUser({
      username,
      email,
      passwordHash: await hashPasswordAsync(password),
      displayName,
      role: 'admin',
      targetLanguage: 'en',
    });
    const token = signAuthToken(user);
    return { user, token };
  },

  async registerUser(params: {
    username: string;
    email: string;
    password: string;
    displayName: string;
    targetLanguage: string;
  }): Promise<{ user: PublicUser; token: string }> {
    const username = params.username?.trim() ?? '';
    const email = params.email?.trim() ?? '';
    const password = params.password ?? '';
    const displayName = params.displayName?.trim() || username;
    const rawLang = params.targetLanguage ?? 'en';
    const targetLanguage = isValidLanguage(rawLang) ? rawLang : 'en';

    if (username.length < 3 || username.length > 40 || !/^[a-zA-Z0-9_.-]+$/.test(username)) {
      throw new ServiceError(
        'Логин должен содержать от 3 до 40 символов (латиница, цифры, _ или -)'
      );
    }
    if (!email.includes('@') || email.length < 5 || email.length > 120) {
      throw new ServiceError('Введите корректный адрес электронной почты');
    }
    if (password.length < 6) {
      throw new ServiceError('Пароль должен содержать не менее 6 символов');
    }
    if (displayName.length > 80) {
      throw new ServiceError('Имя должно содержать не более 80 символов');
    }

    const duplicateEmail = await userRepository.findByLogin(email);
    if (duplicateEmail) {
      throw new ServiceError('Пользователь с таким email уже зарегистрирован', 409);
    }
    const duplicateUsername = await userRepository.findByLogin(username);
    if (duplicateUsername) {
      throw new ServiceError('Этот логин уже занят', 409);
    }

    const user = await userRepository.createUser({
      username,
      email,
      passwordHash: await hashPasswordAsync(password),
      displayName,
      role: 'user',
      targetLanguage,
    });

    // Для языков с кураторским каталогом (сейчас — английский) добавляем 8 стартовых карточек:
    // 6 базовых слов и 2 грамматические конструкции. Языки в режиме самостоятельного добавления стартуют пустыми.
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === targetLanguage);
    if (langMeta?.hasCuratedCatalog) {
      const starterCatalog = await dictionaryRepository.listCatalog(targetLanguage);
      const starterWords = starterCatalog.filter((c) => c.kind === 'word').slice(0, 6);
      const starterGrammar = starterCatalog.filter((c) => c.kind === 'grammar').slice(0, 2);
      for (const item of [...starterWords, ...starterGrammar]) {
        await dictionaryRepository.createEntry({
          userId: user.id,
          language: item.language,
          kind: item.kind,
          term: item.term,
          translation: item.translation,
          transcription: item.transcription,
          exampleSentence: item.exampleSentence,
          grammarNote: item.grammarNote,
        });
      }
    }

    const token = signAuthToken(user);
    return { user, token };
  },

  async loginUser(params: {
    login: string;
    password: string;
  }): Promise<{ user: PublicUser; token: string }> {
    const login = params.login?.trim() ?? '';
    const password = params.password ?? '';
    if (!login || !password) {
      throw new ServiceError('Введите логин (или email) и пароль');
    }

    const record = await userRepository.findByLogin(login);
    if (!record || !(await verifyPasswordAsync(password, record.passwordHash))) {
      throw new ServiceError('Неверный логин или пароль', 401);
    }
    if (record.isBlocked) {
      throw new ServiceError('Учётная запись заблокирована администратором', 403);
    }

    const pub = toPublicUser(record);
    const token = signAuthToken(pub);
    return { user: pub, token };
  },

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    if (!currentPassword || !newPassword) {
      throw new ServiceError('Заполните текущий и новый пароль');
    }
    if (newPassword.length < 6) {
      throw new ServiceError('Новый пароль должен содержать минимум 6 символов');
    }
    const record = await userRepository.findById(userId);
    if (!record) {
      throw new ServiceError('Пользователь не найден', 404);
    }
    if (!(await verifyPasswordAsync(currentPassword, record.passwordHash))) {
      throw new ServiceError('Текущий пароль указан неверно', 400);
    }
    const ok = await userRepository.updatePasswordHash(
      userId,
      await hashPasswordAsync(newPassword)
    );
    if (!ok) {
      throw new ServiceError('Не удалось обновить пароль', 500);
    }
  },

  async requestPasswordReset(emailInput: string): Promise<{
    message: string;
    deliveredViaSmtp: boolean;
    previewCode?: string;
  }> {
    const email = emailInput.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      throw new ServiceError('Укажите корректный адрес электронной почты');
    }

    const neutralMsg =
      'Если аккаунт с таким email существует, на него отправлен код подтверждения (действует 15 минут).';

    const record = await userRepository.findByLogin(email);
    if (!record || record.isBlocked) {
      return { message: neutralMsg, deliveredViaSmtp: false };
    }

    const latest = await verificationCodeRepository.findLatest(record.id, 'reset_password');
    if (latest) {
      const elapsedMs = Date.now() - new Date(latest.createdAt).getTime();
      if (elapsedMs < 60 * 1000) {
        const waitSec = Math.ceil((60 * 1000 - elapsedMs) / 1000);
        throw new ServiceError(`Повторная отправка кода будет доступна через ${waitSec} с`, 429);
      }
    }

    const code = generateSixDigitCode();
    await verificationCodeRepository.createCode({
      userId: record.id,
      purpose: 'reset_password',
      code,
      ttlMinutes: 15,
    });

    const sent = await emailService.sendVerificationCode({
      to: record.email,
      code,
      purpose: 'reset_password',
    });

    return {
      message: neutralMsg,
      deliveredViaSmtp: sent.deliveredViaSmtp,
      previewCode: sent.previewCode,
    };
  },

  async resetPasswordWithCode(params: {
    email: string;
    code: string;
    newPassword: string;
  }): Promise<void> {
    const email = params.email.trim().toLowerCase();
    const code = params.code.trim();
    const newPassword = params.newPassword ?? '';

    if (!email || !email.includes('@')) {
      throw new ServiceError('Укажите корректный email');
    }
    if (!/^\d{6}$/.test(code)) {
      throw new ServiceError('Код должен состоять из 6 цифр');
    }
    if (newPassword.length < 6) {
      throw new ServiceError('Новый пароль должен содержать минимум 6 символов');
    }

    const record = await userRepository.findByLogin(email);
    if (!record || record.isBlocked) {
      throw new ServiceError('Неверный или просроченный код подтверждения', 400);
    }

    const activeCode = await verificationCodeRepository.findLatestActive(
      record.id,
      'reset_password'
    );
    if (!activeCode) {
      throw new ServiceError('Активный код сброса не найден. Запросите новый код.', 400);
    }
    if (new Date(activeCode.expiresAt).getTime() < Date.now()) {
      await verificationCodeRepository.markConsumed(activeCode.id);
      throw new ServiceError('Срок действия кода истёк. Запросите новый код.', 400);
    }
    if (activeCode.attempts >= 5) {
      await verificationCodeRepository.markConsumed(activeCode.id);
      throw new ServiceError('Превышено число попыток. Запросите новый код.', 429);
    }

    if (!verifyVerificationCodeHash(code, activeCode.codeHash)) {
      await verificationCodeRepository.incrementAttempts(activeCode.id);
      throw new ServiceError('Неверный код подтверждения', 400);
    }

    await verificationCodeRepository.markConsumed(activeCode.id);
    await userRepository.updatePasswordHash(record.id, await hashPasswordAsync(newPassword));
  },

  async sendEmailVerification(userId: number): Promise<{
    message: string;
    deliveredViaSmtp: boolean;
    previewCode?: string;
  }> {
    const record = await userRepository.findById(userId);
    if (!record) {
      throw new ServiceError('Пользователь не найден', 404);
    }
    if (record.emailVerified) {
      return { message: 'Адрес электронной почты уже подтверждён.', deliveredViaSmtp: false };
    }

    const latest = await verificationCodeRepository.findLatest(userId, 'verify_email');
    if (latest) {
      const elapsedMs = Date.now() - new Date(latest.createdAt).getTime();
      if (elapsedMs < 60 * 1000) {
        const waitSec = Math.ceil((60 * 1000 - elapsedMs) / 1000);
        throw new ServiceError(`Повторная отправка кода будет доступна через ${waitSec} с`, 429);
      }
    }

    const code = generateSixDigitCode();
    await verificationCodeRepository.createCode({
      userId,
      purpose: 'verify_email',
      code,
      ttlMinutes: 15,
    });
    const sent = await emailService.sendVerificationCode({
      to: record.email,
      code,
      purpose: 'verify_email',
    });

    return {
      message: sent.deliveredViaSmtp
        ? 'Шестизначный код отправлен на ваш email.'
        : 'Код сформирован (SMTP не настроен в этом окружении).',
      deliveredViaSmtp: sent.deliveredViaSmtp,
      previewCode: sent.previewCode,
    };
  },

  async verifyEmailWithCode(userId: number, codeInput: string): Promise<PublicUser> {
    const code = codeInput.trim();
    if (!/^\d{6}$/.test(code)) {
      throw new ServiceError('Код подтверждения должен состоять из 6 цифр');
    }
    const activeCode = await verificationCodeRepository.findLatestActive(userId, 'verify_email');
    if (!activeCode) {
      throw new ServiceError('Активный код подтверждения не найден. Запросите новый.', 400);
    }
    if (new Date(activeCode.expiresAt).getTime() < Date.now()) {
      await verificationCodeRepository.markConsumed(activeCode.id);
      throw new ServiceError('Срок действия кода истёк. Запросите новый.', 400);
    }
    if (activeCode.attempts >= 5) {
      await verificationCodeRepository.markConsumed(activeCode.id);
      throw new ServiceError('Превышено число попыток. Запросите новый код.', 429);
    }
    if (!verifyVerificationCodeHash(code, activeCode.codeHash)) {
      await verificationCodeRepository.incrementAttempts(activeCode.id);
      throw new ServiceError('Неверный код подтверждения', 400);
    }

    await verificationCodeRepository.markConsumed(activeCode.id);
    await userRepository.setEmailVerified(userId, true);
    const updated = await userRepository.findById(userId);
    if (!updated) {
      throw new ServiceError('Пользователь не найден', 404);
    }
    return toPublicUser(updated);
  },

  async resolveAuthenticatedUser(token: string): Promise<PublicUser | null> {
    const payload = verifyAuthTokenSignature(token);
    if (!payload) return null;
    const record = await userRepository.findById(payload.uid);
    if (!record || record.isBlocked) return null;
    return toPublicUser(record);
  },
};
