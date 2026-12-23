import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Mail, Save } from 'lucide-react';
import {
  calculateLevelInfo,
  getLanguageMeta,
  SUPPORTED_LANGUAGES,
} from '../shared/gamification';
import type { LanguageCode, PublicUser } from '../shared/types';
import { apiClient } from '../services/apiClient';

interface ProfileViewProps {
  user: PublicUser;
  onUserUpdated: (user: PublicUser) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, onUserUpdated }) => {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [targetLanguage, setTargetLanguage] = useState<LanguageCode>(user.targetLanguage);
  const [nativeLanguage, setNativeLanguage] = useState(user.nativeLanguage);
  const [dailyGoal, setDailyGoal] = useState(user.dailyGoal);
  const [bio, setBio] = useState(user.bio);

  useEffect(() => {
    setTargetLanguage(user.targetLanguage);
  }, [user.targetLanguage]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Подтверждение email
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifySending, setVerifySending] = useState(false);
  const [verifyConfirming, setVerifyConfirming] = useState(false);
  const [verifyPreviewCode, setVerifyPreviewCode] = useState<string | null>(null);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  // Смена пароля
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);
  const [passNotice, setPassNotice] = useState<string | null>(null);

  const levelInfo = calculateLevelInfo(user.xp);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);
    setSaving(true);
    try {
      const res = await apiClient.updateProfile({
        displayName,
        targetLanguage,
        nativeLanguage,
        dailyGoal,
        bio,
      });
      onUserUpdated(res.user);
      setSavedNotice('Изменения профиля сохранены.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка обновления профиля');
    } finally {
      setSaving(false);
    }
  };

  const handleSendVerification = async () => {
    setVerifyError(null);
    setVerifyMessage(null);
    setVerifySending(true);
    try {
      const res = await apiClient.sendEmailVerification();
      setVerifyOpen(true);
      setVerifyPreviewCode(res.previewCode ?? null);
      setVerifyMessage(
        res.deliveredViaSmtp
          ? 'Код отправлен на вашу почту.'
          : res.message || 'Код создан. Введите его ниже для подтверждения.'
      );
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Не удалось отправить код');
    } finally {
      setVerifySending(false);
    }
  };

  const handleConfirmVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError(null);
    setVerifyMessage(null);
    setVerifyConfirming(true);
    try {
      const res = await apiClient.verifyEmailWithCode(verifyCode.trim());
      onUserUpdated(res.user);
      setVerifyOpen(false);
      setVerifyCode('');
      setVerifyPreviewCode(null);
      setVerifyMessage('Почта подтверждена.');
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Неверный или истёкший код');
    } finally {
      setVerifyConfirming(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    setPassNotice(null);

    if (newPassword !== confirmNewPassword) {
      setPassError('Новый пароль и подтверждение не совпадают');
      return;
    }

    setSavingPass(true);
    try {
      await apiClient.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPassNotice('Пароль успешно обновлён.');
    } catch (err) {
      setPassError(err instanceof Error ? err.message : 'Не удалось изменить пароль');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#686258] flex flex-wrap items-center gap-2">
            <span>
              @{user.username} · {user.email}
            </span>
            {user.emailVerified ? (
              <span className="inline-flex items-center gap-1 font-semibold text-[#3E6249]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Почта подтверждена
              </span>
            ) : (
              <span className="font-semibold text-[#8B6220]">Почта не подтверждена</span>
            )}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#1E2023] sm:text-[28px]">
            Профиль
          </h1>
        </div>

        {!user.emailVerified && !verifyOpen && (
          <button
            type="button"
            disabled={verifySending}
            onClick={() => void handleSendVerification()}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[#8B6220]/40 bg-[#F4EBD6] px-4 py-2 text-xs font-semibold text-[#6F4C14] hover:bg-[#EFE1BE] disabled:opacity-60 cursor-pointer"
          >
            <Mail className="h-3.5 w-3.5" />
            {verifySending ? 'Отправка...' : 'Подтвердить email'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-6">
          {(verifyOpen || verifyMessage || verifyError) && !user.emailVerified && (
            <div className="washi-card rounded-2xl p-5 space-y-3 border border-[#8B6220]/25">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#8B6220]" />
                  <h2 className="font-display text-sm font-bold text-[#1E2023]">
                    Подтверждение адреса электронной почты
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={verifySending}
                  onClick={() => void handleSendVerification()}
                  className="text-xs font-semibold text-[#23425E] hover:underline disabled:opacity-50 cursor-pointer"
                >
                  Отправить код повторно
                </button>
              </div>

              {verifyError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#B54636]/30 bg-[#B54636]/8 px-3.5 py-2.5 text-xs text-[#8F2F22]"
                >
                  {verifyError}
                </div>
              )}
              {verifyMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-[#3E6249]/30 bg-[#E6EFE8] px-3.5 py-2.5 text-xs text-[#2C4834]"
                >
                  {verifyMessage}
                </div>
              )}
              {verifyPreviewCode && (
                <div className="rounded-xl border border-[#23425E]/25 bg-[#E8EEF3] px-3.5 py-2 text-xs text-[#23425E]">
                  Почтовый сервер не настроен — проверочный код для локального запуска:{' '}
                  <strong className="font-mono tracking-widest">{verifyPreviewCode}</strong>
                </div>
              )}

              {verifyOpen && (
                <form
                  onSubmit={(e) => void handleConfirmVerification(e)}
                  className="flex flex-col gap-3 sm:flex-row sm:items-end"
                >
                  <div className="flex-1">
                    <label htmlFor="verify-code" className="block text-xs font-semibold text-[#4D5259]">
                      Шестизначный код
                    </label>
                    <input
                      id="verify-code"
                      type="text"
                      inputMode="numeric"
                      required
                      maxLength={6}
                      value={verifyCode}
                      onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="123456"
                      className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2 font-mono text-sm tracking-widest text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={verifyConfirming || verifyCode.length !== 6}
                    className="rounded-xl bg-[#23425E] px-5 py-2 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-50 cursor-pointer"
                  >
                    {verifyConfirming ? 'Проверка...' : 'Подтвердить'}
                  </button>
                </form>
              )}
            </div>
          )}

          {verifyMessage && user.emailVerified && (
            <div
              role="status"
              className="rounded-xl border border-[#3E6249]/30 bg-[#E6EFE8] px-4 py-3 text-sm text-[#2C4834]"
            >
              {verifyMessage}
            </div>
          )}

          <form onSubmit={handleSave} className="washi-card rounded-2xl p-6 space-y-5">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#B54636]/30 bg-[#B54636]/8 px-4 py-3 text-sm text-[#8F2F22]"
              >
                {error}
              </div>
            )}
            {savedNotice && (
              <div
                role="status"
                className="rounded-xl border border-[#3E6249]/30 bg-[#E6EFE8] px-4 py-3 text-sm text-[#2C4834]"
              >
                {savedNotice}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-semibold text-[#4D5259]">
                  Отображаемое имя
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-native" className="block text-xs font-semibold text-[#4D5259]">
                  Родной язык
                </label>
                <input
                  id="prof-native"
                  type="text"
                  required
                  value={nativeLanguage}
                  onChange={(e) => setNativeLanguage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="prof-target" className="block text-xs font-semibold text-[#4D5259]">
                  Основной изучаемый язык
                </label>
                <select
                  id="prof-target"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value as LanguageCode)}
                  className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nameRu} ({l.nativeName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prof-goal" className="block text-xs font-semibold text-[#4D5259]">
                  Дневная цель (XP)
                </label>
                <input
                  id="prof-goal"
                  type="number"
                  min={10}
                  max={500}
                  step={10}
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 font-mono text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-bio" className="block text-xs font-semibold text-[#4D5259]">
                Цель обучения и заметка о себе
              </label>
              <textarea
                id="prof-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Например: учу английский для путешествий и работы..."
                className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#1E2023] placeholder:text-[#8E867A] focus:border-[#23425E] focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#23425E] px-5 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#193247] disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Сохранение...' : 'Сохранить профиль'}
              </button>
            </div>
          </form>

          {/* Секция смены пароля */}
          <form onSubmit={handleChangePassword} className="washi-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <KeyRound className="h-4 w-4 text-[#23425E]" />
              <h2 className="font-display text-base font-bold text-[#1E2023]">
                Смена пароля
              </h2>
            </div>

            {passError && (
              <div
                role="alert"
                className="rounded-xl border border-[#B54636]/30 bg-[#B54636]/8 px-4 py-3 text-sm text-[#8F2F22]"
              >
                {passError}
              </div>
            )}
            {passNotice && (
              <div
                role="status"
                className="rounded-xl border border-[#3E6249]/30 bg-[#E6EFE8] px-4 py-3 text-sm text-[#2C4834]"
              >
                {passNotice}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="pass-cur" className="block text-xs font-semibold text-[#4D5259]">
                  Текущий пароль
                </label>
                <input
                  id="pass-cur"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="pass-new" className="block text-xs font-semibold text-[#4D5259]">
                  Новый пароль (от 6 симв.)
                </label>
                <input
                  id="pass-new"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="pass-conf" className="block text-xs font-semibold text-[#4D5259]">
                  Подтверждение пароля
                </label>
                <input
                  id="pass-conf"
                  type="password"
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#CFC4B2] bg-[#FAF7F0] px-3 py-2 text-sm text-[#1E2023] focus:border-[#23425E] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingPass}
                className="rounded-xl border border-[#CFC4B2] bg-[#F0EBE0] px-4 py-2.5 text-sm font-semibold text-[#1E2023] hover:border-[#23425E] disabled:opacity-60 cursor-pointer"
              >
                {savingPass ? 'Обновление...' : 'Обновить пароль'}
              </button>
            </div>
          </form>
        </div>

        <aside className="lg:col-span-4 washi-card rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-base font-bold text-[#1E2023]">Ваш прогресс</h2>
          <div className="divide-y divide-[#E5DDD0] text-sm">
            <div className="flex justify-between py-2.5">
              <span className="text-[#686258]">Ранг</span>
              <span className="font-semibold text-[#1E2023]">
                Ур. {levelInfo.level} · {levelInfo.title}
              </span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-[#686258]">Общий опыт</span>
              <span className="font-mono font-semibold text-[#23425E] tabular-nums">
                {user.xp} XP
              </span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-[#686258]">Серия дней</span>
              <span className="font-mono font-semibold text-[#B54636] tabular-nums">
                {user.streakDays} дн.
              </span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-[#686258]">Активный язык</span>
              <span className="font-medium text-[#1E2023]">
                {getLanguageMeta(user.targetLanguage).nameRu}
              </span>
            </div>
          </div>

          <div className="pt-1">
            <div className="mb-2 flex justify-between text-xs text-[#686258] tabular-nums">
              <span>Прогресс уровня</span>
              <span>
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5DDD0]">
              <div
                className="h-full rounded-full bg-[#3E6249]"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
