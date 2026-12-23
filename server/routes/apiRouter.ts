/**
 * Маршрутизатор REST API (Presentation/Controller слой).
 * Делегирует всю бизнес-логику соответствующим сервисам и не обращается напрямую к DAL/SQLite.
 */
import express, { type NextFunction, type Response } from 'express';
import { SUPPORTED_LANGUAGES } from '../../src/shared/gamification';
import {
  authenticateRequest,
  clearSessionCookie,
  requireAuth,
  requireRole,
  setSessionCookie,
  type AuthenticatedRequest,
} from '../middleware/authMiddleware';
import { adminService } from '../services/adminService';
import { aiTutorService } from '../services/aiTutorService';
import { authService, ServiceError } from '../services/authService';
import { dictionaryService } from '../services/dictionaryService';
import { exerciseService } from '../services/exerciseService';
import { socialService } from '../services/socialService';

function parsePositiveInt(value: unknown, label: string): number {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new ServiceError(`Некорректный идентификатор: ${label}`);
  }
  return num;
}

export function createApiRouter(): express.Router {
  const router = express.Router();

  router.use(authenticateRequest);

  const handleAsync =
    (fn: (req: AuthenticatedRequest, res: Response) => Promise<void>) =>
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res)).catch(next);
    };

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Справочник языков (доступен и гостю)
  router.get('/languages', (_req, res) => {
    res.json({ languages: SUPPORTED_LANGUAGES });
  });

  // --- Роль «Гость»: регистрация, вход, первичная настройка администратора ---
  router.get(
    '/auth/bootstrap-status',
    handleAsync(async (_req, res) => {
      const status = await authService.getBootstrapStatus();
      res.json(status);
    })
  );

  router.post(
    '/auth/bootstrap-admin',
    handleAsync(async (req, res) => {
      const result = await authService.bootstrapFirstAdmin(req.body ?? {});
      setSessionCookie(req, res, result.token);
      res.status(201).json(result);
    })
  );

  router.post(
    '/auth/register',
    handleAsync(async (req, res) => {
      const result = await authService.registerUser(req.body ?? {});
      setSessionCookie(req, res, result.token);
      res.status(201).json(result);
    })
  );

  router.post(
    '/auth/login',
    handleAsync(async (req, res) => {
      const result = await authService.loginUser(req.body ?? {});
      setSessionCookie(req, res, result.token);
      res.json(result);
    })
  );

  router.post('/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  router.get(
    '/auth/me',
    handleAsync(async (req, res) => {
      if (!req.user) {
        res.json({ user: null, token: null });
        return;
      }
      res.json({ user: req.user, token: req.authToken ?? null });
    })
  );

  router.post(
    '/auth/request-reset',
    handleAsync(async (req, res) => {
      const result = await authService.requestPasswordReset(String(req.body?.email ?? ''));
      res.json(result);
    })
  );

  router.post(
    '/auth/reset-password',
    handleAsync(async (req, res) => {
      await authService.resetPasswordWithCode({
        email: String(req.body?.email ?? ''),
        code: String(req.body?.code ?? ''),
        newPassword: String(req.body?.newPassword ?? ''),
      });
      res.json({ ok: true });
    })
  );

  router.post(
    '/auth/send-verification',
    requireAuth,
    handleAsync(async (req, res) => {
      const result = await authService.sendEmailVerification(req.user!.id);
      res.json(result);
    })
  );

  router.post(
    '/auth/verify-email',
    requireAuth,
    handleAsync(async (req, res) => {
      const user = await authService.verifyEmailWithCode(
        req.user!.id,
        String(req.body?.code ?? '')
      );
      res.json({ user });
    })
  );

  // --- Профиль и выбор языка ---
  router.patch(
    '/profile',
    requireAuth,
    handleAsync(async (req, res) => {
      const updated = await authService.updateProfile(req.user!.id, req.body ?? {});
      res.json({ user: updated });
    })
  );

  router.patch(
    '/profile/password',
    requireAuth,
    handleAsync(async (req, res) => {
      await authService.changePassword(
        req.user!.id,
        String(req.body?.currentPassword ?? ''),
        String(req.body?.newPassword ?? '')
      );
      res.json({ ok: true });
    })
  );

  router.put(
    '/language',
    requireAuth,
    handleAsync(async (req, res) => {
      const updated = await dictionaryService.switchTargetLanguage(
        req.user!.id,
        String(req.body?.language ?? '')
      );
      res.json({ user: updated });
    })
  );

  // --- Словарь и каталог предложенных вариантов ---
  router.get(
    '/catalog',
    requireAuth,
    handleAsync(async (req, res) => {
      const language =
        typeof req.query.language === 'string' && req.query.language
          ? req.query.language
          : undefined;
      const hasPageParams =
        req.query.page !== undefined ||
        req.query.limit !== undefined ||
        req.query.level !== undefined ||
        req.query.topic !== undefined ||
        req.query.kind !== undefined ||
        req.query.search !== undefined;

      if (hasPageParams) {
        const page = req.query.page !== undefined ? Number(req.query.page) : 1;
        const limit = req.query.limit !== undefined ? Number(req.query.limit) : 40;
        const result = await dictionaryService.getCatalogPage({
          language,
          kind: typeof req.query.kind === 'string' ? req.query.kind : undefined,
          level: typeof req.query.level === 'string' ? req.query.level : undefined,
          topic: typeof req.query.topic === 'string' ? req.query.topic : undefined,
          search: typeof req.query.search === 'string' ? req.query.search : undefined,
          page: Number.isFinite(page) ? Math.floor(page) : 1,
          limit: Number.isFinite(limit) ? Math.floor(limit) : 40,
        });
        res.json(result);
        return;
      }

      const items = await dictionaryService.getCatalog(language);
      res.json({
        items,
        total: items.length,
        page: 1,
        pageSize: items.length,
        totalPages: 1,
      });
    })
  );

  router.get(
    '/dictionary',
    requireAuth,
    handleAsync(async (req, res) => {
      const language =
        typeof req.query.language === 'string' && req.query.language
          ? req.query.language
          : undefined;
      const kind =
        typeof req.query.kind === 'string' && req.query.kind ? req.query.kind : undefined;
      const entries = await dictionaryService.getUserDictionary(req.user!.id, language, kind);
      res.json({ entries });
    })
  );

  router.post(
    '/dictionary',
    requireAuth,
    handleAsync(async (req, res) => {
      const entry = await dictionaryService.addDirectEntry(req.user!.id, req.body ?? {});
      res.status(201).json({ entry });
    })
  );

  router.post(
    '/dictionary/from-catalog',
    requireAuth,
    handleAsync(async (req, res) => {
      const catalogId = parsePositiveInt(req.body?.catalogId, 'карточка каталога');
      const entry = await dictionaryService.addFromCatalog(req.user!.id, catalogId);
      res.status(201).json({ entry });
    })
  );

  router.post(
    '/dictionary/from-catalog/batch',
    requireAuth,
    handleAsync(async (req, res) => {
      const result = await dictionaryService.addBatchFromCatalog(req.user!.id, {
        language: String(req.body?.language ?? ''),
        kind: typeof req.body?.kind === 'string' ? req.body.kind : undefined,
        level: typeof req.body?.level === 'string' ? req.body.level : undefined,
        topic: typeof req.body?.topic === 'string' ? req.body.topic : undefined,
        limit: req.body?.limit !== undefined ? Number(req.body.limit) : undefined,
      });
      res.status(201).json(result);
    })
  );

  router.get(
    '/dictionary/export',
    requireAuth,
    handleAsync(async (req, res) => {
      const language =
        typeof req.query.language === 'string' && req.query.language
          ? req.query.language
          : undefined;
      const csv = await dictionaryService.exportUserDictionaryCsv(req.user!.id, language);
      const suffix = language ?? 'all';
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="lexiforge-${suffix}.csv"`);
      res.send(csv);
    })
  );

  router.post(
    '/dictionary/import',
    requireAuth,
    handleAsync(async (req, res) => {
      const result = await dictionaryService.importEntriesFromData(req.user!.id, {
        language: String(req.body?.language ?? req.user!.targetLanguage),
        format: String(req.body?.format ?? 'csv'),
        content: String(req.body?.content ?? ''),
      });
      res.status(201).json(result);
    })
  );

  router.post(
    '/dictionary/lookup',
    requireAuth,
    handleAsync(async (req, res) => {
      const card = await aiTutorService.lookupWordCard({
        language: String(req.body?.language ?? req.user!.targetLanguage),
        term: String(req.body?.term ?? ''),
      });
      res.json({ card });
    })
  );

  router.patch(
    '/dictionary/:id',
    requireAuth,
    handleAsync(async (req, res) => {
      const entryId = parsePositiveInt(req.params.id, 'запись словаря');
      const entry = await dictionaryService.updateEntry(req.user!.id, entryId, req.body ?? {});
      res.json({ entry });
    })
  );

  router.delete(
    '/dictionary/:id',
    requireAuth,
    handleAsync(async (req, res) => {
      const entryId = parsePositiveInt(req.params.id, 'запись словаря');
      await dictionaryService.deleteEntry(req.user!.id, entryId);
      res.json({ ok: true });
    })
  );

  // --- Игровые упражнения и статистика ---
  router.get(
    '/practice/deck',
    requireAuth,
    handleAsync(async (req, res) => {
      const language =
        typeof req.query.language === 'string' && req.query.language
          ? req.query.language
          : undefined;
      const entries = await exerciseService.getPracticeDeck(req.user!.id, language);
      res.json({ entries });
    })
  );

  router.post(
    '/practice/complete',
    requireAuth,
    handleAsync(async (req, res) => {
      const result = await exerciseService.completeSession(req.user!.id, req.body ?? {});
      const freshUser = await authService.getPublicUserById(req.user!.id);
      res.json({
        ...result,
        xp: freshUser?.xp ?? req.user!.xp,
        streakDays: freshUser?.streakDays ?? req.user!.streakDays,
      });
    })
  );

  router.get(
    '/stats',
    requireAuth,
    handleAsync(async (req, res) => {
      const stats = await exerciseService.getUserStatistics(req.user!.id);
      res.json({ stats });
    })
  );

  // --- Чат с ИИ-помощником (пресеты: study, review) ---
  router.get(
    '/ai/history',
    requireAuth,
    handleAsync(async (req, res) => {
      const preset = typeof req.query.preset === 'string' ? req.query.preset : 'study';
      const language =
        typeof req.query.language === 'string' ? req.query.language : req.user!.targetLanguage;
      const messages = await aiTutorService.getHistory(req.user!.id, preset, language);
      res.json({ messages });
    })
  );

  router.delete(
    '/ai/history',
    requireAuth,
    handleAsync(async (req, res) => {
      const preset = typeof req.query.preset === 'string' ? req.query.preset : 'study';
      const language =
        typeof req.query.language === 'string' ? req.query.language : req.user!.targetLanguage;
      await aiTutorService.clearHistory(req.user!.id, preset, language);
      res.json({ ok: true });
    })
  );

  router.post(
    '/ai/chat',
    requireAuth,
    handleAsync(async (req, res) => {
      const result = await aiTutorService.sendMessage({
        userId: req.user!.id,
        preset: String(req.body?.preset ?? 'study'),
        language: String(req.body?.language ?? req.user!.targetLanguage),
        message: String(req.body?.message ?? ''),
      });
      res.json(result);
    })
  );

  // --- Друзья ---
  router.get(
    '/friends',
    requireAuth,
    handleAsync(async (req, res) => {
      const relations = await socialService.listFriendsAndRequests(req.user!.id);
      res.json({ relations });
    })
  );

  router.get(
    '/users/search',
    requireAuth,
    handleAsync(async (req, res) => {
      const query = typeof req.query.q === 'string' ? req.query.q : '';
      const users = await socialService.searchUsers(query, req.user!.id);
      res.json({ users });
    })
  );

  router.post(
    '/friends/request',
    requireAuth,
    handleAsync(async (req, res) => {
      const targetUserId = parsePositiveInt(req.body?.targetUserId, 'пользователь');
      await socialService.sendFriendRequest(req.user!.id, targetUserId);
      res.status(201).json({ ok: true });
    })
  );

  router.post(
    '/friends/:id/respond',
    requireAuth,
    handleAsync(async (req, res) => {
      const friendshipId = parsePositiveInt(req.params.id, 'заявка в друзья');
      const accept = Boolean(req.body?.accept);
      await socialService.respondToRequest(friendshipId, req.user!.id, accept);
      res.json({ ok: true });
    })
  );

  router.delete(
    '/friends/:id',
    requireAuth,
    handleAsync(async (req, res) => {
      const friendshipId = parsePositiveInt(req.params.id, 'связь дружбы');
      await socialService.removeFriend(friendshipId, req.user!.id);
      res.json({ ok: true });
    })
  );

  // --- Роль «Администратор» ---
  router.get(
    '/admin/dashboard',
    requireRole('admin'),
    handleAsync(async (_req, res) => {
      const stats = await adminService.getDashboardStats();
      res.json({ stats });
    })
  );

  router.get(
    '/admin/users/:id/detail',
    requireRole('admin'),
    handleAsync(async (req, res) => {
      const targetId = parsePositiveInt(req.params.id, 'пользователь');
      const detail = await adminService.getUserDetail(targetId);
      res.json({ detail });
    })
  );

  router.patch(
    '/admin/users/:id/role',
    requireRole('admin'),
    handleAsync(async (req, res) => {
      const targetId = parsePositiveInt(req.params.id, 'пользователь');
      await adminService.changeUserRole(req.user!.id, targetId, String(req.body?.role ?? ''));
      res.json({ ok: true });
    })
  );

  router.patch(
    '/admin/users/:id/block',
    requireRole('admin'),
    handleAsync(async (req, res) => {
      const targetId = parsePositiveInt(req.params.id, 'пользователь');
      await adminService.toggleBlockUser(req.user!.id, targetId, Boolean(req.body?.blocked));
      res.json({ ok: true });
    })
  );

  router.delete(
    '/admin/users/:id',
    requireRole('admin'),
    handleAsync(async (req, res) => {
      const targetId = parsePositiveInt(req.params.id, 'пользователь');
      await adminService.deleteUser(req.user!.id, targetId);
      res.json({ ok: true });
    })
  );

  // --- Управление кураторским каталогом (Администратор) ---
  router.get(
    '/admin/catalog',
    requireRole('admin'),
    handleAsync(async (req, res) => {
      const language =
        typeof req.query.language === 'string' && req.query.language
          ? req.query.language
          : undefined;
      const items = await adminService.listCatalog(language);
      res.json({ items });
    })
  );

  router.post(
    '/admin/catalog',
    requireRole('admin'),
    handleAsync(async (req, res) => {
      const item = await adminService.createCatalogItem(req.body ?? {});
      res.status(201).json({ item });
    })
  );

  router.post(
    '/admin/catalog/import',
    requireRole('admin'),
    handleAsync(async (req, res) => {
      const result = await adminService.importCatalogFromData({
        language: String(req.body?.language ?? 'en'),
        format: String(req.body?.format ?? 'csv'),
        content: String(req.body?.content ?? ''),
      });
      res.status(201).json(result);
    })
  );

  router.patch(
    '/admin/catalog/:id',
    requireRole('admin'),
    handleAsync(async (req, res) => {
      const catalogId = parsePositiveInt(req.params.id, 'карточка каталога');
      const item = await adminService.updateCatalogItem(catalogId, req.body ?? {});
      res.json({ item });
    })
  );

  router.delete(
    '/admin/catalog/:id',
    requireRole('admin'),
    handleAsync(async (req, res) => {
      const catalogId = parsePositiveInt(req.params.id, 'карточка каталога');
      await adminService.deleteCatalogItem(catalogId);
      res.json({ ok: true });
    })
  );

  // Обработка ошибок уровня сервисов
  router.use((err: unknown, _req: express.Request, res: Response, _next: NextFunction) => {
    if (err instanceof ServiceError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    const msg = err instanceof Error ? err.message : 'Внутренняя ошибка сервера';
    res.status(500).json({ error: msg });
  });

  return router;
}
