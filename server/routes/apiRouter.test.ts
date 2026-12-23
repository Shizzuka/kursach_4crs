/**
 * Интеграционные HTTP-тесты REST API (node:test + fetch).
 * Запускают реальный Express-маршрутизатор на эфемерном порту с изолированной временной SQLite БД.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import express from 'express';

const tempDbPath = path.join(os.tmpdir(), `lexiforge-api-test-${Date.now()}-${Math.random().toString(16).slice(2)}.db`);
process.env.DB_PATH = tempDbPath;
process.env.NODE_ENV = 'test';
delete process.env.DEMO_USER_PASSWORD;
delete process.env.SMTP_HOST;

import { initDatabase } from '../dal/database';
import { createApiRouter } from './apiRouter';

interface JsonResponse<T = Record<string, unknown>> {
  status: number;
  body: T;
  headers: Headers;
  text: string;
}

async function apiFetch<T = Record<string, unknown>>(
  baseUrl: string,
  route: string,
  options: RequestInit = {},
  token?: string
): Promise<JsonResponse<T>> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${baseUrl}${route}`, { ...options, headers });
  const text = await res.text();
  let body: unknown = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = {};
  }
  return { status: res.status, body: body as T, headers: res.headers, text };
}

test('HTTP API: полный цикл аутентификации, верификации, сброса пароля, каталога с пагинацией/кэшем, словаря, SM-2 и RBAC', async (t) => {
  await initDatabase();

  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use('/api', createApiRouter());

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  t.after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    for (const suffix of ['', '-wal', '-shm']) {
      try {
        fs.unlinkSync(`${tempDbPath}${suffix}`);
      } catch {
        // Временный файл мог быть уже удалён
      }
    }
  });

  // 1. Публичные маршруты и защита без токена
  const health = await apiFetch<{ status: string }>(baseUrl, '/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.status, 'ok');

  const langs = await apiFetch<{ languages: Array<{ code: string }> }>(baseUrl, '/api/languages');
  assert.equal(langs.status, 200);
  assert.ok(langs.body.languages.length >= 5);

  const unauthDict = await apiFetch(baseUrl, '/api/dictionary');
  assert.equal(unauthDict.status, 401);

  // 2. Первичная настройка администратора
  const bootBefore = await apiFetch<{ needsAdminSetup: boolean }>(
    baseUrl,
    '/api/auth/bootstrap-status'
  );
  assert.equal(bootBefore.status, 200);
  assert.equal(bootBefore.body.needsAdminSetup, true);

  const adminRes = await apiFetch<{ user: { id: number; role: string }; token: string }>(
    baseUrl,
    '/api/auth/bootstrap-admin',
    {
      method: 'POST',
      body: JSON.stringify({
        username: 'apiadmin',
        email: 'admin@api.test',
        password: 'AdminStrongPassword123',
        displayName: 'API Админ',
      }),
    }
  );
  assert.equal(adminRes.status, 201);
  assert.equal(adminRes.body.user.role, 'admin');
  const adminToken = adminRes.body.token;

  // 3. Регистрация пользователя, дубликат и вход
  const regRes = await apiFetch<{
    user: { id: number; role: string; emailVerified?: boolean };
    token: string;
  }>(baseUrl, '/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      username: 'apiuser',
      email: 'user@api.test',
      password: 'OldPassword123',
      displayName: 'API Ученик',
      targetLanguage: 'en',
    }),
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.body.user.role, 'user');
  assert.equal(regRes.body.user.emailVerified, false);

  const dupRes = await apiFetch(baseUrl, '/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      username: 'apiuser',
      email: 'user@api.test',
      password: 'OtherPassword123',
      displayName: 'Дубликат',
      targetLanguage: 'en',
    }),
  });
  assert.equal(dupRes.status, 409);

  const loginRes = await apiFetch<{ user: { id: number }; token: string }>(
    baseUrl,
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ login: 'apiuser', password: 'OldPassword123' }),
    }
  );
  assert.equal(loginRes.status, 200);
  const userToken = loginRes.body.token;

  const meRes = await apiFetch<{ user: { id: number; emailVerified?: boolean } }>(
    baseUrl,
    '/api/auth/me',
    {},
    userToken
  );
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.id, regRes.body.user.id);
  assert.equal(meRes.body.user.emailVerified, false);

  // 4. Подтверждение email по 6-значному коду
  const sendVerify = await apiFetch<{ previewCode?: string; deliveredViaSmtp: boolean }>(
    baseUrl,
    '/api/auth/send-verification',
    { method: 'POST' },
    userToken
  );
  assert.equal(sendVerify.status, 200);
  assert.equal(sendVerify.body.deliveredViaSmtp, false);
  assert.match(sendVerify.body.previewCode ?? '', /^\d{6}$/);

  const wrongVerify = await apiFetch(
    baseUrl,
    '/api/auth/verify-email',
    {
      method: 'POST',
      body: JSON.stringify({ code: sendVerify.body.previewCode === '000000' ? '111111' : '000000' }),
    },
    userToken
  );
  assert.equal(wrongVerify.status, 400);

  const okVerify = await apiFetch<{ user: { emailVerified?: boolean } }>(
    baseUrl,
    '/api/auth/verify-email',
    {
      method: 'POST',
      body: JSON.stringify({ code: sendVerify.body.previewCode }),
    },
    userToken
  );
  assert.equal(okVerify.status, 200);
  assert.equal(okVerify.body.user.emailVerified, true);

  // 5. Восстановление пароля по коду (нейтральный ответ + проверка старого/нового пароля)
  const ghostReset = await apiFetch<{ message: string; previewCode?: string }>(
    baseUrl,
    '/api/auth/request-reset',
    {
      method: 'POST',
      body: JSON.stringify({ email: 'nobody@api.test' }),
    }
  );
  assert.equal(ghostReset.status, 200);
  assert.equal(ghostReset.body.previewCode, undefined);

  const reqReset = await apiFetch<{ message: string; previewCode?: string }>(
    baseUrl,
    '/api/auth/request-reset',
    {
      method: 'POST',
      body: JSON.stringify({ email: 'user@api.test' }),
    }
  );
  assert.equal(reqReset.status, 200);
  assert.equal(reqReset.body.message, ghostReset.body.message);
  assert.match(reqReset.body.previewCode ?? '', /^\d{6}$/);

  const badReset = await apiFetch(baseUrl, '/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({
      email: 'user@api.test',
      code: reqReset.body.previewCode === '123456' ? '654321' : '123456',
      newPassword: 'NewPassword456',
    }),
  });
  assert.equal(badReset.status, 400);

  const okReset = await apiFetch(baseUrl, '/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({
      email: 'user@api.test',
      code: reqReset.body.previewCode,
      newPassword: 'NewPassword456',
    }),
  });
  assert.equal(okReset.status, 200);

  const oldPassLogin = await apiFetch(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ login: 'apiuser', password: 'OldPassword123' }),
  });
  assert.equal(oldPassLogin.status, 401);

  const newPassLogin = await apiFetch<{ token: string }>(baseUrl, '/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ login: 'apiuser', password: 'NewPassword456' }),
  });
  assert.equal(newPassLogin.status, 200);
  const freshUserToken = newPassLogin.body.token;

  // 6. Серверная пагинация, фильтрация и инвалидация кэша каталога
  const pagedB1 = await apiFetch<{
    items: Array<{ id: number; level: string }>;
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    topics?: string[];
  }>(baseUrl, '/api/catalog?language=en&level=B1&page=1&limit=10', {}, freshUserToken);
  assert.equal(pagedB1.status, 200);
  assert.equal(pagedB1.body.items.length, 10);
  assert.equal(pagedB1.body.total, 320);
  assert.equal(pagedB1.body.page, 1);
  assert.equal(pagedB1.body.pageSize, 10);
  assert.equal(pagedB1.body.totalPages, 32);
  assert.ok(Array.isArray(pagedB1.body.topics) && pagedB1.body.topics.length >= 10);

  // Повторный запрос попадает в кэш
  const pagedB1Cached = await apiFetch<{ total: number }>(
    baseUrl,
    '/api/catalog?language=en&level=B1&page=1&limit=10',
    {},
    freshUserToken
  );
  assert.equal(pagedB1Cached.status, 200);
  assert.equal(pagedB1Cached.body.total, 320);

  // 7. RBAC: ученик не может зайти в админку, администратор может и инвалидирует кэш
  const userAdminAttempt = await apiFetch(baseUrl, '/api/admin/dashboard', {}, freshUserToken);
  assert.equal(userAdminAttempt.status, 403);

  const adminDash = await apiFetch<{ stats: { totalUsers: number } }>(
    baseUrl,
    '/api/admin/dashboard',
    {},
    adminToken
  );
  assert.equal(adminDash.status, 200);
  assert.ok(adminDash.body.stats.totalUsers >= 2);

  const createdCat = await apiFetch<{ item: { id: number } }>(
    baseUrl,
    '/api/admin/catalog',
    {
      method: 'POST',
      body: JSON.stringify({
        language: 'en',
        kind: 'word',
        level: 'B1',
        topic: 'IT и инженерия',
        term: 'cacheability',
        translation: 'кэшируемость',
        transcription: '[ˌkæʃ.əˈbɪl.ə.ti]',
        exampleSentence: 'Cacheability improves API latency.',
        grammarNote: 'Неисчисляемое существительное.',
      }),
    },
    adminToken
  );
  assert.equal(createdCat.status, 201);

  const pagedAfterCreate = await apiFetch<{ total: number }>(
    baseUrl,
    '/api/catalog?language=en&level=B1&page=1&limit=10',
    {},
    freshUserToken
  );
  assert.equal(pagedAfterCreate.status, 200);
  assert.equal(pagedAfterCreate.body.total, 321);

  const deletedCat = await apiFetch(
    baseUrl,
    `/api/admin/catalog/${createdCat.body.item.id}`,
    { method: 'DELETE' },
    adminToken
  );
  assert.equal(deletedCat.status, 200);

  const pagedAfterDelete = await apiFetch<{ total: number }>(
    baseUrl,
    '/api/catalog?language=en&level=B1&page=1&limit=10',
    {},
    freshUserToken
  );
  assert.equal(pagedAfterDelete.body.total, 320);

  // 8. CRUD словаря, экспорт CSV, практика SM-2 и статистика
  const addEntry = await apiFetch<{ entry: { id: number; term: string } }>(
    baseUrl,
    '/api/dictionary',
    {
      method: 'POST',
      body: JSON.stringify({
        language: 'en',
        kind: 'word',
        term: 'throughput',
        translation: 'пропускная способность',
        exampleSentence: 'We measured API throughput under load.',
      }),
    },
    freshUserToken
  );
  assert.equal(addEntry.status, 201);

  const listDict = await apiFetch<{ entries: Array<{ id: number }> }>(
    baseUrl,
    '/api/dictionary?language=en',
    {},
    freshUserToken
  );
  assert.equal(listDict.status, 200);
  assert.ok(listDict.body.entries.some((e) => e.id === addEntry.body.entry.id));

  const exportCsv = await apiFetch(baseUrl, '/api/dictionary/export?language=en', {}, freshUserToken);
  assert.equal(exportCsv.status, 200);
  assert.ok(exportCsv.text.includes('throughput'));

  const deckRes = await apiFetch<{ entries: Array<{ id: number }> }>(
    baseUrl,
    '/api/practice/deck?language=en',
    {},
    freshUserToken
  );
  assert.equal(deckRes.status, 200);
  assert.ok(deckRes.body.entries.length >= 1);

  const completeRes = await apiFetch<{ accuracy: number; xpEarned: number }>(
    baseUrl,
    '/api/practice/complete',
    {
      method: 'POST',
      body: JSON.stringify({
        language: 'en',
        mode: 'quiz',
        maxCombo: 1,
        attempts: [{ entryId: addEntry.body.entry.id, quality: 5, correct: true }],
      }),
    },
    freshUserToken
  );
  assert.equal(completeRes.status, 200);
  assert.equal(completeRes.body.accuracy, 100);
  assert.ok(completeRes.body.xpEarned > 0);

  const statsRes = await apiFetch<{ stats: { totalSessions: number } }>(
    baseUrl,
    '/api/stats',
    {},
    freshUserToken
  );
  assert.equal(statsRes.status, 200);
  assert.ok(statsRes.body.stats.totalSessions >= 1);

  const delEntry = await apiFetch(
    baseUrl,
    `/api/dictionary/${addEntry.body.entry.id}`,
    { method: 'DELETE' },
    freshUserToken
  );
  assert.equal(delEntry.status, 200);
});
