import React, { useCallback, useEffect, useState } from 'react';
import { auth, googleAuthProvider, signInWithPopup } from '../lib/firebase';
import type { BillingOrderRecord, CasinoCashoutRequest } from '../game/billing';
import {
  ServerCompensationRecord,
  formatPresentRewardSummary,
} from '../game/loginBonusAndPresents';
import {
  ANTICHEAT_SIGNAL_LABELS,
  AntiCheatReportStatus,
  ServerAntiCheatReport,
} from '../game/antiCheatGuard';

interface AdminOverviewData {
  actor: string;
  karopay: {
    configured: boolean;
    authMode: string;
    portalUrl: string;
  };
  onlinePlayers: number;
  onlinePlayerNames?: string[];
  roomCounts: Record<string, number>;
  billingSummary: {
    totalOrders: number;
    paidOrdersCount: number;
    openOrdersCount: number;
    totalRevenueDollars: number;
  };
  cashoutSummary: {
    totalRequests: number;
    pendingCount: number;
    pendingDollars: number;
    paidDollars: number;
    payoutRatioPct?: number;
    targetBreakEvenPct?: number;
  };
  securityMetrics: {
    rateLimitHits: number;
    failedAdminAuthAttempts: number;
    lastBlockedAt: string | null;
  };
  opsConfig: {
    announcement: string;
    cashoutEnabled: boolean;
    updatedAt: string;
  };
  recentOrders: BillingOrderRecord[];
  cashouts: CasinoCashoutRequest[];
  compensations?: ServerCompensationRecord[];
  antiCheatReports?: ServerAntiCheatReport[];
  antiCheatSummary?: {
    total: number;
    unresolved: number;
    autoClickerCount: number;
    rateLimitCount: number;
  };
  operatorInternalPolicy?: Array<{
    id: string;
    title: string;
    detail: string;
  }>;
  auditLog: Array<{
    id: string;
    timestamp: string;
    actor: string;
    action: string;
    detail: string;
  }>;
}

interface HiddenAdminConsoleModalProps {
  open: boolean;
  onClose: () => void;
  onOpsConfigUpdated?: () => void;
}

export const HiddenAdminConsoleModal: React.FC<HiddenAdminConsoleModalProps> = ({
  open,
  onClose,
  onOpsConfigUpdated,
}) => {
  // Admin Bearer token is kept strictly in React memory (NEVER localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    envPasscodeConfigured: boolean;
    bootstrapRequired: boolean;
  } | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<'compensations' | 'anticheat' | 'cashouts' | 'orders' | 'ops' | 'audit'>('compensations');
  const [antiCheatFilter, setAntiCheatFilter] = useState<'all' | 'open' | 'auto_clicker_tool' | 'rate_limit_exceeded'>('all');
  const [antiCheatNotes, setAntiCheatNotes] = useState<Record<string, string>>({});
  const [transferInputs, setTransferInputs] = useState<Record<string, string>>({});
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [announcementDraft, setAnnouncementDraft] = useState('');
  const [cashoutEnabledDraft, setCashoutEnabledDraft] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Operator Compensation Dispatch Form State
  const [compScope, setCompScope] = useState<'all' | 'individual'>('all');
  const [compTargetName, setCompTargetName] = useState('');
  const [compTargetUid, setCompTargetUid] = useState('');
  const [compTitle, setCompTitle] = useState('');
  const [compMessage, setCompMessage] = useState('');
  const [compGold, setCompGold] = useState('500');
  const [compStones, setCompStones] = useState('5');
  const [compShards, setCompShards] = useState('0');
  const [compCasinoCoins, setCompCasinoCoins] = useState('0');
  const [compGuildMedals, setCompGuildMedals] = useState('0');
  const [compHiPotions, setCompHiPotions] = useState('0');
  const [compExpiresDays, setCompExpiresDays] = useState('30');
  const [compSubmitting, setCompSubmitting] = useState(false);

  const fetchOverview = useCallback(async (token: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setAdminToken(null);
        setOverview(null);
        setAuthError(data?.error || '管理者認証の確認に失敗しました。');
        return;
      }
      setOverview(data as AdminOverviewData);
      setAnnouncementDraft(data.opsConfig?.announcement || '');
      setCashoutEnabledDraft(data.opsConfig?.cashoutEnabled !== false);
    } catch {
      setAuthError('運営サーバーへの接続に失敗しました。');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    fetch('/api/admin/auth/status', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        setAuthStatus({
          envPasscodeConfigured: Boolean(d?.envPasscodeConfigured),
          bootstrapRequired: Boolean(d?.bootstrapRequired),
        });
      })
      .catch(() => null);

    if (adminToken) {
      void fetchOverview(adminToken);
    }
  }, [open, adminToken, fetchOverview]);

  if (!open) return null;

  const handleBootstrapPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcodeInput.length < 10) {
      setAuthError('パスコードは10文字以上で設定してください。');
      return;
    }
    if (passcodeInput !== confirmPasscodeInput) {
      setAuthError('確認用パスコードが一致しません。');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.token) {
        setAuthError(data?.error || '初回設定に失敗しました。');
        return;
      }
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setAdminToken(data.token);
      await fetchOverview(data.token);
    } catch {
      setAuthError('通信エラーが発生しました。');
    } finally {
      setLoading(false);
    }
  };

  const handlePasscodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.token) {
        setAuthError(data?.error || 'パスコードが正しくありません。');
        return;
      }
      setPasscodeInput('');
      setAdminToken(data.token);
      await fetchOverview(data.token);
    } catch {
      setAuthError('通信エラーが発生しました。');
    } finally {
      setLoading(false);
    }
  };

  const handleFirebaseAdminSignIn = async () => {
    setAuthError(null);
    setLoading(true);
    try {
      let user = auth.currentUser;
      if (!user) {
        const cred = await signInWithPopup(auth, googleAuthProvider);
        user = cred.user;
      }
      const idToken = await user.getIdToken(true);
      setAdminToken(idToken);
      await fetchOverview(idToken);
    } catch {
      setAuthError('Google管理者アカウントでの認証に失敗しました。');
    } finally {
      setLoading(false);
    }
  };

  const handleCashoutDecision = async (cashoutId: string, decision: 'paid' | 'rejected') => {
    if (!adminToken) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/cashouts/${encodeURIComponent(cashoutId)}/decision`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        decision,
        transferId: transferInputs[cashoutId] || '',
        adminNote: noteInputs[cashoutId] || '',
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setFeedback(`エラー: ${data?.error || '更新に失敗しました'}`);
      return;
    }
    setFeedback(
      decision === 'paid'
        ? `✅ ${cashoutId} をKaroPay送金完了として記録しました。`
        : `↩️ ${cashoutId} を却下しました（プレイヤーはカジノ画面からコイン返還を受け取れます）。`
    );
    await fetchOverview(adminToken);
  };

  const handleSaveOpsConfig = async () => {
    if (!adminToken) return;
    setFeedback(null);
    const res = await fetch('/api/admin/ops-config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        announcement: announcementDraft,
        cashoutEnabled: cashoutEnabledDraft,
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setFeedback(`エラー: ${data?.error || '設定保存に失敗しました'}`);
      return;
    }
    setFeedback('✅ 運営設定を更新しました。');
    onOpsConfigUpdated?.();
    await fetchOverview(adminToken);
  };

  const handleAdminVerifyOrder = async (orderId: string) => {
    if (!adminToken) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/billing/${encodeURIComponent(orderId)}/verify`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setFeedback(`エラー: ${data?.error || 'KaroPay照会に失敗しました'}`);
      return;
    }
    setFeedback(`注文 ${orderId} の最新ステータス: ${data.order.status}`);
    await fetchOverview(adminToken);
  };

  const handleSendCompensation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || compSubmitting) return;
    setFeedback(null);
    setCompSubmitting(true);
    try {
      const hiPotionQty = Math.max(0, Math.floor(Number(compHiPotions) || 0));
      const res = await fetch('/api/admin/compensations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          scope: compScope,
          targetPlayerName: compScope === 'individual' ? compTargetName.trim() : null,
          targetPlayerUid: compScope === 'individual' ? compTargetUid.trim() : null,
          title: compTitle.trim(),
          message: compMessage.trim(),
          expiresInDays: Number(compExpiresDays) > 0 ? Number(compExpiresDays) : null,
          rewards: {
            gold: Math.max(0, Math.floor(Number(compGold) || 0)),
            stones: Math.max(0, Math.floor(Number(compStones) || 0)),
            equipShards: Math.max(0, Math.floor(Number(compShards) || 0)),
            casinoCoins: Math.max(0, Math.floor(Number(compCasinoCoins) || 0)),
            guildMedals: Math.max(0, Math.floor(Number(compGuildMedals) || 0)),
            combatItems: hiPotionQty > 0 ? { item_hi_potion: hiPotionQty } : undefined,
          },
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setFeedback(`エラー: ${data?.error || '補填の配布に失敗しました'}`);
        return;
      }
      setFeedback(
        compScope === 'all'
          ? `全員宛に補填「${data.compensation.title}」を配布しました（プレゼントBOXへ反映）。`
          : `個人（${data.compensation.targetPlayerName || data.compensation.targetPlayerUid}）宛に補填「${data.compensation.title}」を配布しました。`
      );
      setCompTitle('');
      setCompMessage('');
      if (compScope === 'individual') {
        setCompTargetName('');
        setCompTargetUid('');
      }
      onOpsConfigUpdated?.();
      await fetchOverview(adminToken);
    } catch {
      setFeedback('エラー: 補填送信中に通信エラーが発生しました。');
    } finally {
      setCompSubmitting(false);
    }
  };

  const handleRevokeCompensation = async (compId: string) => {
    if (!adminToken) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/compensations/${encodeURIComponent(compId)}/revoke`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setFeedback(`エラー: ${data?.error || '補填の取消に失敗しました'}`);
      return;
    }
    setFeedback(`補填 ${compId} を配布取消にしました。`);
    await fetchOverview(adminToken);
  };

  const handleUpdateAntiCheatStatus = async (
    reportId: string,
    status: AntiCheatReportStatus,
    fallbackNote: string
  ) => {
    if (!adminToken) return;
    setFeedback(null);
    const operatorNote = antiCheatNotes[reportId] ?? fallbackNote;
    const res = await fetch(`/api/admin/anticheat/${encodeURIComponent(reportId)}/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status, operatorNote }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setFeedback(`エラー: ${data?.error || '監視報告の更新に失敗しました'}`);
      return;
    }
    const statusLabelMap: Record<AntiCheatReportStatus, string> = {
      open: '未対応',
      reviewed: '確認済',
      actioned: '対処済',
      dismissed: '却下',
    };
    setFeedback(`報告 ${reportId} を「${statusLabelMap[status]}」に更新しました。`);
    await fetchOverview(adminToken);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[94dvh] flex flex-col rounded-2xl border border-rose-500/60 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-rose-300">
              運営管理コンソール（管理者専用・非公開）
            </h2>
            <p className="text-xs text-slate-400">
              通常プレイヤーUIには一切表示されません。すべての操作はサーバー認証・監査ログで保護されています。
            </p>
          </div>
          <div className="flex items-center gap-2">
            {adminToken && (
              <button
                type="button"
                onClick={() => {
                  setAdminToken(null);
                  setOverview(null);
                }}
                className="min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                ログアウト
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Auth Gate vs Authenticated Dashboard */}
        {!overview ? (
          <div className="p-6 max-w-lg mx-auto w-full space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <div className="text-sm font-extrabold text-white">
                管理者本人確認（サーバー認証）
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                登録済みオーナーのGoogleアカウント、またはサーバー側管理者パスコードで認証してください。
              </p>

              <button
                type="button"
                disabled={loading}
                onClick={handleFirebaseAdminSignIn}
                className="min-h-[44px] w-full rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-sm"
              >
                Google 管理者アカウントで認証する
              </button>

              <div className="border-t border-slate-800 pt-3">
                {authStatus?.bootstrapRequired ? (
                  <form onSubmit={handleBootstrapPasscode} className="space-y-2.5">
                    <div className="text-xs font-bold text-amber-300">
                      初回セットアップ：管理者パスコードを設定（10文字以上・サーバーにハッシュ保存）
                    </div>
                    <input
                      type="password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="新しい管理者パスコード（10文字以上）"
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                      autoComplete="new-password"
                    />
                    <input
                      type="password"
                      value={confirmPasscodeInput}
                      onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                      placeholder="確認用パスコード"
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                      autoComplete="new-password"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className="min-h-[44px] w-full rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm"
                    >
                      管理者パスコードを初回登録して入る
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handlePasscodeLogin} className="space-y-2.5">
                    <div className="text-xs font-bold text-slate-300">
                      管理者パスコードで認証
                    </div>
                    <input
                      type="password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="管理者パスコードを入力"
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                      autoComplete="current-password"
                    />
                    <button
                      type="submit"
                      disabled={loading}
                      className="min-h-[44px] w-full rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-sm"
                    >
                      パスコード認証でログイン
                    </button>
                  </form>
                )}
              </div>

              {authError && (
                <div className="rounded-lg border border-rose-500/50 bg-rose-950/50 px-3 py-2 text-xs text-rose-200 font-semibold">
                  {authError}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs tabular-nums">
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <div className="text-slate-400">オンライン人数</div>
                <div className="text-xl font-black text-sky-300 mt-0.5">
                  {overview.onlinePlayers} 名
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <div className="text-slate-400">KaroPay 確定売上</div>
                <div className="text-xl font-black text-amber-300 mt-0.5">
                  ${overview.billingSummary.totalRevenueDollars.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-400">
                  完了 {overview.billingSummary.paidOrdersCount} / 全体 {overview.billingSummary.totalOrders}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <div className="text-slate-400">未処理カジノ換金 / 還元率</div>
                <div className="text-xl font-black text-rose-300 mt-0.5">
                  {overview.cashoutSummary.pendingCount} 件 (${overview.cashoutSummary.pendingDollars})
                </div>
                <div className="text-[11px] text-slate-400">
                  送金済: ${overview.cashoutSummary.paidDollars} / 還元比 {overview.cashoutSummary.payoutRatioPct ?? 0}% (目標{overview.cashoutSummary.targetBreakEvenPct ?? 50}%)
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <div className="text-slate-400">セキュリティ防御</div>
                <div className="text-xl font-black text-emerald-300 mt-0.5">
                  制限 {overview.securityMetrics.rateLimitHits} 件
                </div>
                <div className="text-[11px] text-slate-400">
                  不正認証ブロック: {overview.securityMetrics.failedAdminAuthAttempts}
                </div>
              </div>
            </div>

            {feedback && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-3.5 py-2 text-xs font-bold text-emerald-200">
                {feedback}
              </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
              {(
                [
                  {
                    id: 'compensations',
                    label: `補填配布 (${(overview.compensations || []).filter((c) => !c.revoked).length})`,
                    badge: 0,
                  },
                  {
                    id: 'anticheat',
                    label: '連打監視・共有',
                    badge: overview.antiCheatSummary?.unresolved || 0,
                  },
                  {
                    id: 'cashouts',
                    label: `カジノ→KaroPay換金 (${overview.cashoutSummary.pendingCount})`,
                    badge: 0,
                  },
                  { id: 'orders', label: `課金注文 (${overview.recentOrders.length})`, badge: 0 },
                  { id: 'ops', label: 'お知らせ＆運用設定', badge: 0 },
                  { id: 'audit', label: '監査ログ', badge: 0 },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`min-h-[40px] px-3 rounded-lg border text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 ${
                    tab === t.id
                      ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  <span>{t.label}</span>
                  {t.badge > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black">
                      {t.badge}
                    </span>
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => adminToken && fetchOverview(adminToken)}
                className="ml-auto min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-900 text-xs font-bold text-slate-200 cursor-pointer"
              >
                再読込
              </button>
            </div>

            {/* Tab 0: Operator Compensation Dispatch (All / Individual -> Present Box) */}
            {tab === 'compensations' && (
              <div className="space-y-4">
                <form
                  onSubmit={handleSendCompensation}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-extrabold text-amber-300">
                      運営補填を送信する（対象プレイヤーのプレゼントBOXへ届きます）
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setCompTitle('臨時メンテナンスのお詫び');
                          setCompMessage('臨時メンテナンスにご協力いただきありがとうございました。お詫びをお受け取りください。');
                          setCompGold('500');
                          setCompStones('5');
                          setCompShards('10');
                          setCompCasinoCoins('0');
                          setCompGuildMedals('0');
                          setCompHiPotions('3');
                        }}
                        className="min-h-[34px] px-2.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-200 font-bold cursor-pointer"
                      >
                        メンテお詫び雛形
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCompTitle('不具合修正の補填について');
                          setCompMessage('ご不便をおかけいたしました。補填アイテムをプレゼントBOXへお送りしました。');
                          setCompGold('1000');
                          setCompStones('10');
                          setCompShards('15');
                          setCompCasinoCoins('300');
                          setCompGuildMedals('3');
                          setCompHiPotions('5');
                        }}
                        className="min-h-[34px] px-2.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-200 font-bold cursor-pointer"
                      >
                        不具合補填雛形
                      </button>
                    </div>
                  </div>

                  {/* Scope Selector: All vs Individual */}
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-300">配布対象:</span>
                    <button
                      type="button"
                      data-testid="admin-comp-scope-all"
                      onClick={() => setCompScope('all')}
                      className={`min-h-[38px] px-3.5 rounded-lg border font-extrabold cursor-pointer ${
                        compScope === 'all'
                          ? 'border-amber-300 bg-amber-400 text-slate-950'
                          : 'border-slate-700 bg-slate-950 text-slate-300'
                      }`}
                    >
                      全員に配布
                    </button>
                    <button
                      type="button"
                      data-testid="admin-comp-scope-individual"
                      onClick={() => setCompScope('individual')}
                      className={`min-h-[38px] px-3.5 rounded-lg border font-extrabold cursor-pointer ${
                        compScope === 'individual'
                          ? 'border-sky-300 bg-sky-400 text-slate-950'
                          : 'border-slate-700 bg-slate-950 text-slate-300'
                      }`}
                    >
                      個人を指定して配布
                    </button>
                  </div>

                  {compScope === 'individual' && (
                    <div className="space-y-2 rounded-lg border border-sky-500/35 bg-slate-950/70 p-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block font-bold text-sky-200 mb-1">
                            対象プレイヤー名（大文字小文字区別なし）
                          </label>
                          <input
                            type="text"
                            value={compTargetName}
                            onChange={(e) => setCompTargetName(e.target.value)}
                            placeholder="例: アーク"
                            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-300 mb-1">
                            対象Google UID（任意・確実指定用）
                          </label>
                          <input
                            type="text"
                            value={compTargetUid}
                            onChange={(e) => setCompTargetUid(e.target.value)}
                            placeholder="任意"
                            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                          />
                        </div>
                      </div>
                      {overview.onlinePlayerNames && overview.onlinePlayerNames.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-[11px] text-slate-400">オンライン中から選択:</span>
                          {overview.onlinePlayerNames.map((pName) => (
                            <button
                              key={pName}
                              type="button"
                              onClick={() => setCompTargetName(pName)}
                              className="min-h-[30px] px-2.5 rounded border border-sky-500/40 bg-sky-950/50 hover:bg-sky-900/60 text-sky-200 text-[11px] font-bold cursor-pointer"
                            >
                              {pName}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-200 mb-1">補填タイトル</label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={compTitle}
                        onChange={(e) => setCompTitle(e.target.value)}
                        placeholder="例: 臨時メンテナンスのお詫び"
                        className="w-full min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-200 mb-1">受取期限（日数・0で無期限）</label>
                      <input
                        type="number"
                        min={0}
                        max={365}
                        value={compExpiresDays}
                        onChange={(e) => setCompExpiresDays(e.target.value)}
                        className="w-full min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-200 mb-1">メッセージ</label>
                    <input
                      type="text"
                      maxLength={300}
                      value={compMessage}
                      onChange={(e) => setCompMessage(e.target.value)}
                      placeholder="例: ご迷惑をおかけしたお詫びとして、以下のアイテムをお送りいたします。"
                      className="w-full min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {[
                      { label: 'ゴールド (G)', val: compGold, set: setCompGold },
                      { label: '強化魔石', val: compStones, set: setCompStones },
                      { label: '装備結晶', val: compShards, set: setCompShards },
                      { label: 'カジノコイン', val: compCasinoCoins, set: setCompCasinoCoins },
                      { label: 'ギルド勲章', val: compGuildMedals, set: setCompGuildMedals },
                      { label: 'ハイポーション', val: compHiPotions, set: setCompHiPotions },
                    ].map((field) => (
                      <div key={field.label}>
                        <label className="block font-bold text-slate-300 mb-1">{field.label}</label>
                        <input
                          type="number"
                          min={0}
                          value={field.val}
                          onChange={(e) => field.set(e.target.value)}
                          className="w-full min-h-[38px] px-2.5 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white tabular-nums"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={compSubmitting}
                    data-testid="admin-send-compensation-btn"
                    className="min-h-[44px] px-5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-50 text-white font-extrabold text-sm cursor-pointer"
                  >
                    {compSubmitting
                      ? '送信中...'
                      : compScope === 'all'
                      ? '全プレイヤーへ補填を配布する'
                      : '指定プレイヤーへ個別補填を配布する'}
                  </button>
                </form>

                {/* Sent Compensation History */}
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-slate-300">
                    配布済み補填履歴
                  </div>
                  {(overview.compensations || []).length === 0 ? (
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-center text-xs text-slate-400">
                      まだ配布した補填はありません。
                    </div>
                  ) : (
                    (overview.compensations || []).map((comp) => (
                      <div
                        key={comp.id}
                        className={`rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2 text-xs ${
                          comp.revoked
                            ? 'border-slate-800 bg-slate-900/50 opacity-60'
                            : 'border-slate-800 bg-slate-900'
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`font-extrabold ${
                                comp.scope === 'all' ? 'text-amber-300' : 'text-sky-300'
                              }`}
                            >
                              {comp.scope === 'all'
                                ? '全員配布'
                                : `個人: ${comp.targetPlayerName || comp.targetPlayerUid || '-'}`}
                            </span>
                            <span className="font-bold text-white">{comp.title}</span>
                            {comp.revoked && (
                              <span className="text-rose-300 font-bold">（取消済）</span>
                            )}
                          </div>
                          <div className="text-amber-200 font-bold tabular-nums">
                            {formatPresentRewardSummary(comp.rewards)}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {comp.id} · {comp.createdAt.slice(0, 19).replace('T', ' ')}
                          </div>
                        </div>

                        {!comp.revoked && (
                          <button
                            type="button"
                            onClick={() => handleRevokeCompensation(comp.id)}
                            className="min-h-[36px] px-3 rounded-lg border border-rose-500/50 bg-rose-950/50 hover:bg-rose-900/60 text-rose-200 font-bold cursor-pointer"
                          >
                            配布取消
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Tab 1: Casino -> KaroPay Cashouts */}
            {tab === 'cashouts' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                  <span>
                    プレイヤーからのカジノコイン→KaroPay残高への換金申請一覧です。KaroPayで送金後、「送金完了」を押してください。
                  </span>
                  <a
                    href="https://karopay.karon.jp"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] inline-flex items-center px-3 rounded-lg bg-amber-500 text-slate-950 font-extrabold"
                  >
                    KaroPayを開く ↗
                  </a>
                </div>
                {overview.cashouts.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-center text-xs text-slate-400">
                    換金申請はまだありません。
                  </div>
                ) : (
                  overview.cashouts.map((c) => (
                    <div
                      key={c.cashoutId}
                      className="rounded-xl border border-slate-800 bg-slate-900 p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs sm:text-sm">
                          <span className="font-extrabold text-amber-300 tabular-nums">
                            ${c.karopayDollars}
                          </span>
                          <span className="text-slate-400 mx-1.5">
                            ({c.coinAmount.toLocaleString()} コイン)
                          </span>
                          <span className="font-bold text-white">
                            受取先: {c.karopayRecipient}
                          </span>
                          <span className="text-slate-400 ml-2">申請者: {c.playerName}</span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            c.status === 'paid'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : c.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {c.status === 'paid'
                            ? '送金完了'
                            : c.status === 'rejected'
                            ? '却下（返還可）'
                            : '送金待ち'}
                        </span>
                      </div>

                      {c.status === 'pending' && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={transferInputs[c.cashoutId] || ''}
                            onChange={(e) =>
                              setTransferInputs((p) => ({ ...p, [c.cashoutId]: e.target.value }))
                            }
                            placeholder="KaroPay送金ID / メモ (任意)"
                            className="flex-1 min-w-[180px] min-h-[38px] px-2.5 rounded-lg border border-slate-700 bg-slate-950 text-xs text-white"
                          />
                          <input
                            type="text"
                            value={noteInputs[c.cashoutId] || ''}
                            onChange={(e) =>
                              setNoteInputs((p) => ({ ...p, [c.cashoutId]: e.target.value }))
                            }
                            placeholder="運営メモ / 却下理由 (任意)"
                            className="flex-1 min-w-[160px] min-h-[38px] px-2.5 rounded-lg border border-slate-700 bg-slate-950 text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleCashoutDecision(c.cashoutId, 'paid')}
                            className="min-h-[38px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
                          >
                            ✅ 送金完了にする
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCashoutDecision(c.cashoutId, 'rejected')}
                            className="min-h-[38px] px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold"
                          >
                            ✕ 却下してコイン返還
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 2: KaroPay Billing Orders */}
            {tab === 'orders' && (
              <div className="space-y-2">
                {overview.recentOrders.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-center text-xs text-slate-400">
                    課金注文はまだありません。
                  </div>
                ) : (
                  overview.recentOrders.map((o) => (
                    <div
                      key={o.orderId}
                      className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">{o.productName}</span>
                        <span className="text-amber-300 font-bold ml-2 tabular-nums">
                          ${o.amount}
                        </span>
                        <span className="text-slate-400 ml-2">
                          ({o.playerName} / {o.status}
                          {o.fulfilled ? '・付与済' : ''})
                        </span>
                        <div className="text-[11px] font-mono text-slate-500">{o.orderId}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAdminVerifyOrder(o.orderId)}
                        className="min-h-[36px] px-3 rounded-lg border border-sky-500/40 bg-sky-500/15 text-sky-200 font-bold"
                      >
                        KaroPay照会
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 3: Live Ops Config */}
            {tab === 'ops' && (
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-200 mb-1">
                    ゲーム内 運営お知らせバナー（空欄で非表示）
                  </label>
                  <input
                    type="text"
                    value={announcementDraft}
                    onChange={(e) => setAnnouncementDraft(e.target.value)}
                    maxLength={180}
                    placeholder="例：週末イベント開催中！災厄ボス25種に挑戦しよう！"
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                  />
                </div>
                <label className="flex items-center gap-2 font-bold text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cashoutEnabledDraft}
                    onChange={(e) => setCashoutEnabledDraft(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span>カジノコイン → KaroPay 換金申請の受付を有効にする</span>
                </label>
                <button
                  type="button"
                  onClick={handleSaveOpsConfig}
                  className="min-h-[44px] px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm"
                >
                  設定を保存・配信する
                </button>
              </div>
            )}

            {/* Tab 5: Confidential Operator-Only Anti-Cheat Policy & Reports */}
            {tab === 'anticheat' && (
              <div className="space-y-4 text-xs">
                {/* Operator-only shared rules (STRICTLY CONFIDENTIAL) */}
                <div className="rounded-xl border border-rose-500/50 bg-rose-950/30 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-extrabold text-rose-200">
                      運営内部共有ルール（プレイヤー非公開・社外秘）
                    </div>
                    <span className="px-2 py-0.5 rounded border border-rose-400/50 bg-rose-900/60 text-[10px] font-black text-rose-100">
                      運営限定共有
                    </span>
                  </div>
                  <p className="text-[11px] text-rose-200/80 leading-relaxed">
                    ※以下の仕様・閾値・自動報告の仕組みは運営内部でのみ共有する機密事項です。一般プレイヤー画面・お知らせ・チャット・公開APIには一切公開しません。
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                    {(overview.operatorInternalPolicy || []).map((rule, idx) => (
                      <div
                        key={rule.id}
                        className="rounded-lg border border-rose-500/30 bg-slate-950/80 p-3 space-y-1"
                      >
                        <div className="font-extrabold text-amber-300">
                          {idx + 1}. {rule.title}
                        </div>
                        <div className="text-[11px] text-slate-300 leading-relaxed">
                          {rule.detail}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Summary KPI cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl border border-rose-500/40 bg-slate-900 p-3">
                    <div className="text-[11px] text-slate-400">未対応の報告</div>
                    <div className="text-lg font-black text-rose-300">
                      {overview.antiCheatSummary?.unresolved || 0} 件
                    </div>
                  </div>
                  <div className="rounded-xl border border-amber-500/40 bg-slate-900 p-3">
                    <div className="text-[11px] text-slate-400">連打ツール検知</div>
                    <div className="text-lg font-black text-amber-300">
                      {overview.antiCheatSummary?.autoClickerCount || 0} 件
                    </div>
                  </div>
                  <div className="rounded-xl border border-sky-500/40 bg-slate-900 p-3">
                    <div className="text-[11px] text-slate-400">5秒200回超過</div>
                    <div className="text-lg font-black text-sky-300">
                      {overview.antiCheatSummary?.rateLimitCount || 0} 件
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-slate-900 p-3">
                    <div className="text-[11px] text-slate-400">累計報告数</div>
                    <div className="text-lg font-black text-slate-100">
                      {overview.antiCheatSummary?.total || 0} 件
                    </div>
                  </div>
                </div>

                {/* Filter buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'all', label: 'すべて' },
                      { id: 'open', label: '未対応のみ' },
                      { id: 'auto_clicker_tool', label: '連打ツール検知' },
                      { id: 'rate_limit_exceeded', label: '5秒200回超過' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setAntiCheatFilter(f.id)}
                      className={`min-h-[36px] px-3 rounded-lg border text-xs font-extrabold cursor-pointer ${
                        antiCheatFilter === f.id
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-800 bg-slate-900 text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Incoming reports list */}
                {(() => {
                  const list = (overview.antiCheatReports || []).filter((r) => {
                    if (antiCheatFilter === 'open') return r.status === 'open';
                    if (antiCheatFilter === 'auto_clicker_tool') return r.violationType === 'auto_clicker_tool';
                    if (antiCheatFilter === 'rate_limit_exceeded') return r.violationType === 'rate_limit_exceeded';
                    return true;
                  });

                  if (list.length === 0) {
                    return (
                      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-center text-slate-400">
                        該当する自動監視報告はありません。
                      </div>
                    );
                  }

                  const statusMeta: Record<
                    AntiCheatReportStatus,
                    { label: string; cls: string }
                  > = {
                    open: { label: '未対応', cls: 'border-rose-500/60 bg-rose-950/60 text-rose-200' },
                    reviewed: { label: '確認済', cls: 'border-sky-500/60 bg-sky-950/60 text-sky-200' },
                    actioned: { label: '対処済', cls: 'border-emerald-500/60 bg-emerald-950/60 text-emerald-200' },
                    dismissed: { label: '却下', cls: 'border-slate-600 bg-slate-800 text-slate-300' },
                  };

                  return (
                    <div className="space-y-3">
                      {list.map((report) => {
                        const st = statusMeta[report.status] || statusMeta.open;
                        const isTool = report.violationType === 'auto_clicker_tool';
                        return (
                          <div
                            key={report.id}
                            className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded border text-[11px] font-black ${
                                    isTool
                                      ? 'border-rose-500/60 bg-rose-900/50 text-rose-200'
                                      : 'border-amber-500/60 bg-amber-900/50 text-amber-200'
                                  }`}
                                >
                                  {isTool ? '連打ツール疑い検知' : '5秒間200回上限超過'}
                                </span>
                                <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${st.cls}`}>
                                  {st.label}
                                </span>
                                <span className="font-extrabold text-white text-sm">
                                  {report.playerName}
                                </span>
                                <span className="text-[11px] text-slate-400 font-mono">
                                  {report.source === 'server_ws' ? '[Server-WS]' : '[Client]'} / {report.actionType}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono">
                                {report.createdAt.slice(0, 19).replace('T', ' ')} / {report.id}
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {report.signals.map((sig) => (
                                <span
                                  key={sig}
                                  className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-[11px] font-bold text-amber-200"
                                >
                                  {ANTICHEAT_SIGNAL_LABELS[sig] || sig}
                                </span>
                              ))}
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 font-mono text-[11px]">
                              <div>
                                <div className="text-slate-500">5秒回数</div>
                                <div className="font-bold text-rose-300">{report.metrics.windowCount5s} 回</div>
                              </div>
                              <div>
                                <div className="text-slate-500">瞬間CPS</div>
                                <div className="font-bold text-amber-300">{report.metrics.peakCps} /秒</div>
                              </div>
                              <div>
                                <div className="text-slate-500">平均間隔</div>
                                <div className="font-bold text-slate-200">{report.metrics.meanIntervalMs} ms</div>
                              </div>
                              <div>
                                <div className="text-slate-500">標準偏差</div>
                                <div className="font-bold text-slate-200">{report.metrics.stdDevMs} ms</div>
                              </div>
                              <div>
                                <div className="text-slate-500">等間隔集中</div>
                                <div className="font-bold text-slate-200">
                                  {Math.round(report.metrics.maxBinRatio * 100)}%
                                </div>
                              </div>
                              <div>
                                <div className="text-slate-500">非信頼入力</div>
                                <div className="font-bold text-rose-300">{report.metrics.untrustedCount} 回</div>
                              </div>
                              <div>
                                <div className="text-slate-500">5ms未満</div>
                                <div className="font-bold text-rose-300">{report.metrics.sub5msCount} 回</div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-mono">
                              <span>IP: {report.clientIp}</span>
                              {report.playerUid && <span>UID: {report.playerUid}</span>}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <input
                                type="text"
                                value={antiCheatNotes[report.id] ?? report.operatorNote}
                                onChange={(e) =>
                                  setAntiCheatNotes((prev) => ({
                                    ...prev,
                                    [report.id]: e.target.value,
                                  }))
                                }
                                maxLength={200}
                                placeholder="運営対応メモ（任意・内部のみ）"
                                className="flex-1 min-w-[200px] min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-xs text-white"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateAntiCheatStatus(report.id, 'reviewed', report.operatorNote)
                                }
                                className="min-h-[38px] px-3 rounded-lg border border-sky-500/60 bg-sky-900/40 hover:bg-sky-800/60 text-sky-200 font-extrabold cursor-pointer"
                              >
                                確認済
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateAntiCheatStatus(report.id, 'actioned', report.operatorNote)
                                }
                                className="min-h-[38px] px-3 rounded-lg border border-emerald-500/60 bg-emerald-900/40 hover:bg-emerald-800/60 text-emerald-200 font-extrabold cursor-pointer"
                              >
                                対処済
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateAntiCheatStatus(report.id, 'dismissed', report.operatorNote)
                                }
                                className="min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer"
                              >
                                却下
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Tab 4: Security Audit Log */}
            {tab === 'audit' && (
              <div className="space-y-1.5 text-xs font-mono">
                {overview.auditLog.length === 0 ? (
                  <div className="text-slate-400 p-4 text-center">監査ログはまだありません。</div>
                ) : (
                  overview.auditLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 flex flex-wrap gap-2"
                    >
                      <span className="text-slate-500">{entry.timestamp.slice(0, 19).replace('T', ' ')}</span>
                      <span className="text-sky-300 font-bold">{entry.action}</span>
                      <span className="text-amber-300">[{entry.actor}]</span>
                      <span className="text-slate-200">{entry.detail}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
