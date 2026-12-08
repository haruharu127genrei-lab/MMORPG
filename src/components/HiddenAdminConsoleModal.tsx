import React, { useCallback, useEffect, useState } from 'react';
import { auth, googleAuthProvider, signInWithPopup } from '../lib/firebase';
import type { BillingOrderRecord, CasinoCashoutRequest } from '../game/billing';

interface AdminOverviewData {
  actor: string;
  karopay: {
    configured: boolean;
    authMode: string;
    portalUrl: string;
  };
  onlinePlayers: number;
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
  const [tab, setTab] = useState<'cashouts' | 'orders' | 'ops' | 'audit'>('cashouts');
  const [transferInputs, setTransferInputs] = useState<Record<string, string>>({});
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [announcementDraft, setAnnouncementDraft] = useState('');
  const [cashoutEnabledDraft, setCashoutEnabledDraft] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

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
    setFeedback(`✅ 注文 ${orderId} の最新ステータス: ${data.order.status}`);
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
                  { id: 'cashouts', label: `カジノ→KaroPay換金 (${overview.cashoutSummary.pendingCount})` },
                  { id: 'orders', label: `課金注文 (${overview.recentOrders.length})` },
                  { id: 'ops', label: 'お知らせ＆運用設定' },
                  { id: 'audit', label: '監査ログ' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`min-h-[40px] px-3 rounded-lg border text-xs font-extrabold ${
                    tab === t.id
                      ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => adminToken && fetchOverview(adminToken)}
                className="ml-auto min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-900 text-xs font-bold text-slate-200"
              >
                再読込
              </button>
            </div>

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
