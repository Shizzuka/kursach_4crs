/**
 * Общие типы предметной области, разделяемые между серверным слоем (Node.js)
 * и клиентским приложением (React).
 */

export type UserRole = 'guest' | 'user' | 'admin';

export type LanguageCode = 'en' | 'de' | 'es' | 'fr' | 'ja';

export type ItemKind = 'word' | 'grammar';

export type ExerciseMode = 'flashcards' | 'quiz' | 'typing' | 'grammar' | 'match' | 'cloze';

export interface BulkImportResult {
  addedCount: number;
  skippedCount: number;
  invalidCount: number;
  totalRows: number;
  errors: string[];
}

export interface WordLookupCard {
  translation: string;
  transcription: string;
  exampleSentence: string;
  grammarNote: string;
  kind: ItemKind;
}

export type AiPreset = 'study' | 'review';

export type FriendshipStatus = 'pending' | 'accepted' | 'declined';

export interface LanguageOption {
  code: LanguageCode;
  nameRu: string;
  nativeName: string;
  speechLocale: string;
  description: string;
  hasCuratedCatalog: boolean;
}

export interface PublicUser {
  id: number;
  username: string;
  email: string;
  displayName: string;
  role: Exclude<UserRole, 'guest'>;
  targetLanguage: LanguageCode;
  nativeLanguage: string;
  bio: string;
  dailyGoal: number;
  xp: number;
  streakDays: number;
  isBlocked: boolean;
  emailVerified?: boolean;
  createdAt: string;
  lastActiveAt: string;
}

export interface DictionaryEntry {
  id: number;
  userId: number;
  language: LanguageCode;
  kind: ItemKind;
  term: string;
  translation: string;
  transcription: string;
  exampleSentence: string;
  grammarNote: string;
  masteryLevel: number; // 0..5
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: string;
  createdAt: string;
}

export type CatalogLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface CuratedCatalogItem {
  id: number;
  language: LanguageCode;
  kind: ItemKind;
  level: CatalogLevel;
  topic: string;
  term: string;
  translation: string;
  transcription: string;
  exampleSentence: string;
  grammarNote: string;
}

export interface CatalogPageResponse {
  items: CuratedCatalogItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  topics: string[];
}

export interface DailyActivityPoint {
  date: string;
  exercisesCount: number;
  wordsReviewed: number;
  xpEarned: number;
}

export interface RecentSessionItem {
  id: number;
  language: LanguageCode;
  mode: ExerciseMode;
  totalItems: number;
  correctItems: number;
  accuracy: number;
  xpEarned: number;
  createdAt: string;
}

export interface UserStatistics {
  totalWords: number;
  masteredWords: number;
  dueForReview: number;
  grammarCount: number;
  totalSessions: number;
  averageAccuracy: number;
  xp: number;
  streakDays: number;
  dailyGoal: number;
  todayXp: number;
  byLanguage: Array<{ language: LanguageCode; count: number; mastered: number }>;
  dailyActivity: DailyActivityPoint[];
  recentSessions: RecentSessionItem[];
}

export interface AiChatMessage {
  id: number;
  userId: number;
  preset: AiPreset;
  language: LanguageCode;
  sender: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface FriendRelation {
  friendshipId: number;
  userId: number;
  username: string;
  displayName: string;
  targetLanguage: LanguageCode;
  xp: number;
  streakDays: number;
  status: FriendshipStatus;
  direction: 'incoming' | 'outgoing' | 'connected';
}

export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers7d: number;
  blockedUsers: number;
  totalDictionaryEntries: number;
  totalExerciseSessions: number;
  averagePlatformAccuracy: number;
  languageDistribution: Array<{ language: LanguageCode; learners: number; entries: number }>;
  users: Array<
    PublicUser & {
      wordsCount: number;
      sessionsCount: number;
      avgAccuracy: number;
    }
  >;
}

export interface AdminUserDetail {
  user: PublicUser;
  stats: UserStatistics;
}

export interface CollabPublicQuestion {
  index: number;
  term: string;
  kind: ItemKind;
  hint: string;
  options: string[];
}

export interface CollabQuestion extends CollabPublicQuestion {
  correctAnswer: string;
}

export interface CollabParticipant {
  userId: number;
  username: string;
  displayName: string;
  score: number;
  answeredCount: number;
  ready: boolean;
}

export interface CollabRoomState {
  roomCode: string;
  language: LanguageCode;
  hostUserId: number;
  status: 'waiting' | 'active' | 'finished';
  currentQuestionIndex: number;
  totalQuestions: number;
  questions: CollabPublicQuestion[];
  participants: CollabParticipant[];
}
