import React, { useEffect, useRef, useState } from 'react';
import { Bell, CheckCircle2, LogOut, SlidersHorizontal, Smartphone, UserCheck } from 'lucide-react';
import { IOSInstallGuideModal, PWAInstallButton } from './PWAControls';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { LinkedGoogleAccountRecord } from '../game/rules';
import {
  PLAYER_NAME_MAX_LENGTH,
  maskEmailForDisplay,
  suggestPlayerNameFromGoogle,
  validatePlayerName,
} from '../game/playerProfile';

interface TitleGoogleUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

interface TitleScreenProps {
  initialPlayerName: string;
  nameRegistered: boolean;
  googleUser: TitleGoogleUser | null;
  linkedGoogleAccount: LinkedGoogleAccountRecord | null;
  isGoogleAuthBusy?: boolean;
  googleAuthNotice?: string | null;
  onGoogleLogin: () => void;
  onGoogleLogout: () => void;
  onStartGame: (registeredPlayerName: string) => void;
  onOpenControlSettings?: () => void;
  onOpenNotices?: () => void;
  unreadNoticesCount?: number;
  settingsOpen?: boolean;
  controlHintText?: string;
}

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

const GoogleMarkSvg: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"
    />
    <path
      fill="#34A853"
      d="M3.6 7.4l3.2 2.3C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 8.2 2.5 4.9 4.6 3.6 7.4z"
    />
    <path
      fill="#FBBC05"
      d="M12 21.5c2.5 0 4.6-.8 6.2-2.2l-2.9-2.4c-.8.5-1.9.9-3.3.9-2.5 0-4.7-1.7-5.5-4l-3.2 2.5C4.7 19.3 8.1 21.5 12 21.5z"
    />
    <path
      fill="#4285F4"
      d="M21.1 14.2c0-.5-.1-.9-.1-1.3H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.9l2.9 2.4c1.7-1.6 2.8-3.9 2.8-7.9z"
    />
  </svg>
);

export const TitleScreen: React.FC<TitleScreenProps> = ({
  initialPlayerName,
  nameRegistered,
  googleUser,
  linkedGoogleAccount,
  isGoogleAuthBusy = false,
  googleAuthNotice = null,
  onGoogleLogin,
  onGoogleLogout,
  onStartGame,
  onOpenControlSettings,
  onOpenNotices,
  unreadNoticesCount = 0,
  settingsOpen = false,
  controlHintText,
}) => {
  const {
    isTouchDevice,
    isPortrait,
    isIOS,
    isInstalled,
    isIOSInAppBrowser,
    inAppBrowserName,
    enterLandscapeFullscreen,
  } = usePWAInstall();
  const [portraitTipDismissed, setPortraitTipDismissed] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [draftName, setDraftName] = useState<string>(() =>
    nameRegistered ? initialPlayerName : ''
  );
  const [nameError, setNameError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Sync restored registered name (e.g., after Google profile sync completes)
  useEffect(() => {
    if (nameRegistered && initialPlayerName.trim().length > 0 && draftName.trim().length === 0) {
      setDraftName(initialPlayerName);
      setNameError(null);
    }
  }, [nameRegistered, initialPlayerName, draftName]);

  const googleSuggestedName = googleUser
    ? suggestPlayerNameFromGoogle(googleUser.displayName, googleUser.email)
    : '';

  // Auto-suggest Google display name once when signing in with an empty draft
  useEffect(() => {
    if (googleUser && !nameRegistered && draftName.trim().length === 0 && googleSuggestedName) {
      setDraftName(googleSuggestedName);
      setNameError(null);
    }
  }, [googleUser, nameRegistered, draftName, googleSuggestedName]);

  const handleAttemptStart = () => {
    const check = validatePlayerName(draftName);
    if (!check.valid) {
      setNameError(check.error || 'プレイヤー名を入力してください。');
      nameInputRef.current?.focus();
      return;
    }
    setNameError(null);
    if (isTouchDevice) {
      void enterLandscapeFullscreen();
    }
    onStartGame(check.sanitized);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (settingsOpen) return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isEditable) return;
      if (e.code === 'Enter') {
        e.preventDefault();
        handleAttemptStart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const trimmedLength = draftName.trim().length;
  const canSubmit = validatePlayerName(draftName).valid;

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between p-4 sm:p-8 md:p-12 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] overflow-y-auto pointer-events-auto"
      style={{
        background:
          'linear-gradient(90deg, rgba(6, 10, 22, 0.90) 0%, rgba(6, 10, 22, 0.66) 52%, rgba(6, 10, 22, 0.22) 100%)',
      }}
    >
      {/* Top negative space balance */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-[11px] sm:text-xs tracking-widest text-amber-300/90 font-semibold">
          <span>AETHERIA CHRONICLES</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">SANCTUARY PLAINS REALTIME REALM</span>
        </div>

        {isTouchDevice && isPortrait && !portraitTipDismissed && (
          <div
            data-testid="mobile-landscape-hint"
            className="flex items-center gap-2 rounded-lg border border-sky-400/50 bg-slate-900/95 px-3 py-1.5 text-[11px] text-sky-200"
          >
            <span>横画面にすると広く快適に操作できます</span>
            <button
              type="button"
              onClick={() => setPortraitTipDismissed(true)}
              aria-label="横画面案内を閉じる"
              className="px-1.5 py-0.5 text-slate-300 hover:text-white font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Left-third focal Title Lockup + Name Registration & Google Account Panel */}
      <div className="max-w-xl my-auto py-3 sm:py-4">
        <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
          <svg
            viewBox="0 0 72 72"
            className="w-11 h-11 sm:w-14 sm:h-14 shrink-0"
            aria-hidden="true"
          >
            <polygon
              points="36,4 64,20 64,52 36,68 8,52 8,20"
              fill="#0f172a"
              stroke="#f59e0b"
              strokeWidth="2.5"
            />
            <polygon
              points="36,11 57,23 57,49 36,61 15,49 15,23"
              fill="#1e293b"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <path
              d="M36 16 L41 32 L54 36 L41 40 L36 56 L31 40 L18 36 L31 32 Z"
              fill="#fbbf24"
            />
            <circle cx="36" cy="36" r="5" fill="#e0f2fe" />
          </svg>
          <div>
            <p className="text-[11px] sm:text-xs font-semibold tracking-widest text-sky-300">
              エセリア・オンライン 3D MMORPG
            </p>
            <h1
              className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mt-0.5"
              style={{ textWrap: 'balance' }}
            >
              AETHERIA ONLINE
            </h1>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4 sm:mb-5 max-w-lg">
          サンクチュアリ平原を舞台に、二次職スキル連携・古代鍛冶炉での武具精錬・生活採取と錬金調理・そして巨大ワールドボス討伐に挑む3DアクションRPG。
        </p>

        {/* Registration & Google Link Card */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAttemptStart();
          }}
          className="rounded-xl border border-slate-700/90 bg-slate-950/88 backdrop-blur-md p-3.5 sm:p-4 shadow-2xl space-y-3.5 mb-4 max-w-lg"
        >
          {/* Step 1: Player Name Registration */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="title-player-name-input"
                className="text-xs font-bold text-slate-100 flex items-center gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>冒険者ネームを登録</span>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    nameRegistered
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {nameRegistered ? '登録済み' : '必須'}
                </span>
              </label>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                {trimmedLength} / {PLAYER_NAME_MAX_LENGTH}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={nameInputRef}
                id="title-player-name-input"
                data-testid="title-player-name-input"
                type="text"
                value={draftName}
                maxLength={PLAYER_NAME_MAX_LENGTH}
                autoComplete="nickname"
                placeholder="あなたの名前を入力（1〜16文字）"
                onChange={(e) => {
                  setDraftName(e.target.value);
                  if (nameError) setNameError(null);
                }}
                className={`flex-1 min-h-[42px] rounded-lg border px-3 py-2 text-sm font-semibold text-white bg-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 transition ${
                  nameError
                    ? 'border-rose-500 focus:ring-rose-500/40'
                    : 'border-slate-700 focus:border-amber-400 focus:ring-amber-400/30'
                }`}
              />
              {googleSuggestedName && draftName.trim() !== googleSuggestedName && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(googleSuggestedName);
                    setNameError(null);
                  }}
                  className="min-h-[42px] px-2.5 rounded-lg border border-sky-500/40 bg-sky-950/60 hover:bg-sky-900/70 text-sky-200 text-[11px] font-bold whitespace-nowrap cursor-pointer transition shrink-0"
                >
                  Google名を使う
                </button>
              )}
            </div>

            {nameError ? (
              <p className="text-[11px] font-semibold text-rose-300" role="alert">
                {nameError}
              </p>
            ) : (
              <p className="text-[11px] text-slate-400">
                チャット・マルチプレイ・ランキング・運営補填の宛先として記録されます。
              </p>
            )}
          </div>

          {/* Step 2: Optional Google Login & Account Record */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-200">
                Googleアカウント連携（初回データ記録・クラウド同期）
              </span>
              {googleUser && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>記録済み</span>
                </span>
              )}
            </div>

            {googleUser ? (
              <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-bold text-white truncate">
                    {googleUser.displayName || 'Googleアカウント'}
                    {googleUser.email && (
                      <span className="ml-1.5 font-normal text-slate-300">
                        ({maskEmailForDisplay(googleUser.email)})
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-emerald-200/85 tabular-nums flex flex-wrap gap-x-2.5 gap-y-0.5">
                    <span>初回連携: {formatShortDate(linkedGoogleAccount?.linkedAt)}</span>
                    <span>ログイン回数: {linkedGoogleAccount?.loginCount || 1}回</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onGoogleLogout}
                  className="min-h-[34px] px-2.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>ログアウト</span>
                </button>
              </div>
            ) : (
              <div className="space-y-1.5">
                <button
                  type="button"
                  data-testid="title-google-login-btn"
                  disabled={isGoogleAuthBusy}
                  onClick={onGoogleLogin}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-600 bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition shadow-sm"
                >
                  <GoogleMarkSvg />
                  <span>
                    {isGoogleAuthBusy
                      ? 'Googleアカウントへ接続中...'
                      : 'Googleでログインしてプロフィールを記録'}
                  </span>
                </button>
                {linkedGoogleAccount && (
                  <p className="text-[11px] text-sky-300/90 tabular-nums">
                    前回連携記録: {linkedGoogleAccount.displayName || maskEmailForDisplay(linkedGoogleAccount.email)}（初回 {formatShortDate(linkedGoogleAccount.linkedAt)} ・ 再ログインで同期）
                  </p>
                )}
              </div>
            )}

            {googleAuthNotice && (
              <p className="text-[11px] text-amber-300/95">{googleAuthNotice}</p>
            )}
          </div>

          {/* Primary Start Action */}
          <div className="pt-1 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              data-start="true"
              data-testid="title-start-game-btn"
              className={`flex-1 min-h-[46px] px-5 py-3 rounded-lg font-extrabold text-xs sm:text-sm tracking-wide transition cursor-pointer shadow-lg whitespace-nowrap ${
                canSubmit
                  ? 'bg-amber-500 hover:bg-amber-400 active:translate-y-0.5 text-slate-950'
                  : 'bg-amber-500/45 hover:bg-amber-500/60 text-slate-950/80'
              }`}
            >
              {nameRegistered
                ? 'ワールドへ接続して冒険を始める'
                : 'この名前を登録して冒険を始める'}
            </button>
          </div>
        </form>

        {/* Secondary Controls & PWA Install */}
        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenNotices && (
            <button
              type="button"
              data-testid="title-open-notices-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenNotices();
              }}
              className="min-h-[42px] px-4 py-2.5 rounded-lg border border-amber-400/60 bg-slate-900/95 hover:bg-slate-800 text-amber-200 font-bold text-xs sm:text-sm tracking-wide transition cursor-pointer shadow-lg whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Bell className="w-4 h-4 shrink-0" />
              <span>運営からのお知らせ</span>
              {unreadNoticesCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black tabular-nums">
                  {unreadNoticesCount}
                </span>
              )}
            </button>
          )}
          {onOpenControlSettings && (
            <button
              type="button"
              data-testid="title-open-control-settings-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenControlSettings();
              }}
              className="min-h-[42px] px-4 py-2.5 rounded-lg border border-sky-400/60 bg-slate-900/95 hover:bg-slate-800 text-sky-100 font-bold text-xs sm:text-sm tracking-wide transition cursor-pointer shadow-lg whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" />
              <span>操作・初期設定</span>
            </button>
          )}
          {isIOS && !isInstalled && (
            <button
              type="button"
              data-testid="title-ios-pwa-guide-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                setIosGuideOpen(true);
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-lg border border-amber-400/80 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-extrabold text-xs sm:text-sm tracking-wide transition cursor-pointer shadow-lg whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Smartphone className="w-4 h-4 shrink-0" />
              <span>iPhoneでアプリとして遊ぶ手順</span>
            </button>
          )}
          <PWAInstallButton />
        </div>
      </div>

      {/* Bottom single-line flat borderless control hint */}
      <div className="text-[11px] sm:text-xs text-slate-300/90 tracking-wide leading-relaxed">
        {controlHintText ||
          'スマホ: 横画面フルスクリーン推奨 · 左スティック移動 · 画面ドラッグ視点回転 · タップ攻撃 / PC: WASD · Shift · Space · 1–4 スキル'}
      </div>

      <IOSInstallGuideModal
        open={iosGuideOpen}
        onClose={() => setIosGuideOpen(false)}
        isInAppBrowser={isIOSInAppBrowser}
        inAppBrowserName={inAppBrowserName}
      />
    </div>
  );
};
