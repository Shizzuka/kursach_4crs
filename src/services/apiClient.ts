/**
 * Клиентский слой взаимодействия с REST API сервера.
 * Токен авторизации хранится исключительно в оперативной памяти клиента (без localStorage).
 */
import type {
  AdminDashboardStats,
  AdminUserDetail,
  AiChatMessage,
  AiPreset,
  BulkImportResult,
  CatalogLevel,
  CatalogPageResponse,
  CuratedCatalogItem,
  DictionaryEntry,
  ExerciseMode,
  FriendRelation,
  ItemKind,
  LanguageCode,
  PublicUser,
  UserStatistics,
  WordLookupCard,
} from '../shared/types';

let memoryAuthToken: string | null = null;

export function setMemoryToken(token: string | null): void {
  memoryAuthToken = token;
}

export function getMemoryToken(): string | null {
  return memoryAuthToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (memoryAuthToken) {
    headers['Authorization'] = `Bearer ${memoryAuthToken}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Ошибка запроса (${res.status})`);
  }
  return data as T;
}

export const apiClient = {
  getBootstrapStatus: () => request<{ needsAdminSetup: boolean }>('/api/auth/bootstrap-status'),

  bootstrapAdmin: (payload: {
    username: string;
    email: string;
    password: string;
    displayName: string;
  }) =>
    request<{ user: PublicUser; token: string }>('/api/auth/bootstrap-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  register: (payload: {
    username: string;
    email: string;
    password: string;
    displayName: string;
    targetLanguage: LanguageCode;
  }) =>
    request<{ user: PublicUser; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { login: string; password: string }) =>
    request<{ user: PublicUser; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  me: () => request<{ user: PublicUser | null; token: string | null }>('/api/auth/me'),

  requestPasswordReset: (email: string) =>
    request<{ message: string; deliveredViaSmtp: boolean; previewCode?: string }>(
      '/api/auth/request-reset',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    ),

  resetPasswordWithCode: (payload: { email: string; code: string; newPassword: string }) =>
    request<{ ok: boolean }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  sendEmailVerification: () =>
    request<{ message: string; deliveredViaSmtp: boolean; previewCode?: string }>(
      '/api/auth/send-verification',
      { method: 'POST' }
    ),

  verifyEmailWithCode: (code: string) =>
    request<{ user: PublicUser }>('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  updateProfile: (payload: {
    displayName?: string;
    targetLanguage?: LanguageCode;
    nativeLanguage?: string;
    bio?: string;
    dailyGoal?: number;
  }) =>
    request<{ user: PublicUser }>('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ ok: boolean }>('/api/profile/password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  switchLanguage: (language: LanguageCode) =>
    request<{ user: PublicUser }>('/api/language', {
      method: 'PUT',
      body: JSON.stringify({ language }),
    }),

  getDictionary: (language?: LanguageCode, kind?: ItemKind) => {
    const params = new URLSearchParams();
    if (language) params.set('language', language);
    if (kind) params.set('kind', kind);
    const qs = params.toString();
    return request<{ entries: DictionaryEntry[] }>(`/api/dictionary${qs ? `?${qs}` : ''}`);
  },

  getCatalog: (language?: LanguageCode) => {
    const qs = language ? `?language=${encodeURIComponent(language)}` : '';
    return request<{ items: CuratedCatalogItem[]; total?: number }>(`/api/catalog${qs}`);
  },

  getCatalogPage: (params: {
    language?: LanguageCode;
    kind?: 'all' | ItemKind;
    level?: 'all' | CatalogLevel;
    topic?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const q = new URLSearchParams();
    if (params.language) q.set('language', params.language);
    if (params.kind && params.kind !== 'all') q.set('kind', params.kind);
    if (params.level && params.level !== 'all') q.set('level', params.level);
    if (params.topic && params.topic !== 'all') q.set('topic', params.topic);
    if (params.search?.trim()) q.set('search', params.search.trim());
    q.set('page', String(params.page ?? 1));
    q.set('limit', String(params.limit ?? 30));
    return request<CatalogPageResponse>(`/api/catalog?${q.toString()}`);
  },

  addDictionaryEntry: (payload: {
    language: LanguageCode;
    kind: ItemKind;
    term: string;
    translation: string;
    transcription?: string;
    exampleSentence?: string;
    grammarNote?: string;
  }) =>
    request<{ entry: DictionaryEntry }>('/api/dictionary', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  importFromCatalog: (catalogId: number) =>
    request<{ entry: DictionaryEntry }>('/api/dictionary/from-catalog', {
      method: 'POST',
      body: JSON.stringify({ catalogId }),
    }),

  importCatalogBatch: (payload: {
    language: LanguageCode;
    kind?: 'all' | ItemKind;
    level?: 'all' | CatalogLevel;
    topic?: string;
    limit?: number;
  }) =>
    request<{ addedCount: number; skippedCount: number; remainingCount: number }>(
      '/api/dictionary/from-catalog/batch',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  updateDictionaryEntry: (
    id: number,
    payload: {
      kind?: ItemKind;
      term?: string;
      translation?: string;
      transcription?: string;
      exampleSentence?: string;
      grammarNote?: string;
    }
  ) =>
    request<{ entry: DictionaryEntry }>(`/api/dictionary/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteDictionaryEntry: (id: number) =>
    request<{ ok: boolean }>(`/api/dictionary/${id}`, { method: 'DELETE' }),

  importDictionaryFile: (payload: {
    language: LanguageCode;
    format: 'csv' | 'json';
    content: string;
  }) =>
    request<BulkImportResult>('/api/dictionary/import', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  exportDictionaryCsv: async (language?: LanguageCode): Promise<string> => {
    const qs = language ? `?language=${encodeURIComponent(language)}` : '';
    const headers: Record<string, string> = { 'X-Requested-With': 'XMLHttpRequest' };
    if (memoryAuthToken) {
      headers['Authorization'] = `Bearer ${memoryAuthToken}`;
    }
    const res = await fetch(`/api/dictionary/export${qs}`, {
      headers,
      credentials: 'include',
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `Ошибка экспорта (${res.status})`);
    }
    return res.text();
  },

  lookupWordCard: (language: LanguageCode, term: string) =>
    request<{ card: WordLookupCard }>('/api/dictionary/lookup', {
      method: 'POST',
      body: JSON.stringify({ language, term }),
    }),

  getPracticeDeck: (language?: LanguageCode) => {
    const qs = language ? `?language=${encodeURIComponent(language)}` : '';
    return request<{ entries: DictionaryEntry[] }>(`/api/practice/deck${qs}`);
  },

  completePractice: (payload: {
    language: LanguageCode;
    mode: ExerciseMode;
    maxCombo: number;
    attempts: Array<{ entryId: number; quality: number; correct: boolean }>;
  }) =>
    request<{
      xpEarned: number;
      accuracy: number;
      comboBonusXp: number;
      updatedEntries: DictionaryEntry[];
      xp: number;
      streakDays: number;
    }>('/api/practice/complete', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getStats: () => request<{ stats: UserStatistics }>('/api/stats'),

  getAiHistory: (preset: AiPreset, language: LanguageCode) =>
    request<{ messages: AiChatMessage[] }>(
      `/api/ai/history?preset=${encodeURIComponent(preset)}&language=${encodeURIComponent(language)}`
    ),

  clearAiHistory: (preset: AiPreset, language: LanguageCode) =>
    request<{ ok: boolean }>(
      `/api/ai/history?preset=${encodeURIComponent(preset)}&language=${encodeURIComponent(language)}`,
      { method: 'DELETE' }
    ),

  sendAiMessage: (payload: { preset: AiPreset; language: LanguageCode; message: string }) =>
    request<{ userMessage: AiChatMessage; assistantMessage: AiChatMessage }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getFriends: () => request<{ relations: FriendRelation[] }>('/api/friends'),

  searchUsers: (query: string) =>
    request<{ users: PublicUser[] }>(`/api/users/search?q=${encodeURIComponent(query)}`),

  sendFriendRequest: (targetUserId: number) =>
    request<{ ok: boolean }>('/api/friends/request', {
      method: 'POST',
      body: JSON.stringify({ targetUserId }),
    }),

  respondFriendRequest: (friendshipId: number, accept: boolean) =>
    request<{ ok: boolean }>(`/api/friends/${friendshipId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ accept }),
    }),

  removeFriend: (friendshipId: number) =>
    request<{ ok: boolean }>(`/api/friends/${friendshipId}`, { method: 'DELETE' }),

  getAdminDashboard: () => request<{ stats: AdminDashboardStats }>('/api/admin/dashboard'),

  getAdminUserDetail: (userId: number) =>
    request<{ detail: AdminUserDetail }>(`/api/admin/users/${userId}/detail`),

  setUserRole: (userId: number, role: 'user' | 'admin') =>
    request<{ ok: boolean }>(`/api/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),

  toggleUserBlocked: (userId: number, blocked: boolean) =>
    request<{ ok: boolean }>(`/api/admin/users/${userId}/block`, {
      method: 'PATCH',
      body: JSON.stringify({ blocked }),
    }),

  deleteUser: (userId: number) =>
    request<{ ok: boolean }>(`/api/admin/users/${userId}`, { method: 'DELETE' }),

  getAdminCatalog: (language?: LanguageCode) => {
    const qs = language ? `?language=${encodeURIComponent(language)}` : '';
    return request<{ items: CuratedCatalogItem[] }>(`/api/admin/catalog${qs}`);
  },

  createAdminCatalogItem: (payload: {
    language: LanguageCode;
    kind: ItemKind;
    level: CatalogLevel;
    topic?: string;
    term: string;
    translation: string;
    transcription?: string;
    exampleSentence?: string;
    grammarNote?: string;
  }) =>
    request<{ item: CuratedCatalogItem }>('/api/admin/catalog', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAdminCatalogItem: (
    catalogId: number,
    payload: {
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
  ) =>
    request<{ item: CuratedCatalogItem }>(`/api/admin/catalog/${catalogId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  importAdminCatalogFile: (payload: {
    language: LanguageCode;
    format: 'csv' | 'json';
    content: string;
  }) =>
    request<BulkImportResult>('/api/admin/catalog/import', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteAdminCatalogItem: (catalogId: number) =>
    request<{ ok: boolean }>(`/api/admin/catalog/${catalogId}`, { method: 'DELETE' }),
};
