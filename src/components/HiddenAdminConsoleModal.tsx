import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CreditCard,
  Download,
  FileText,
  Gift,
  LayoutDashboard,
  LogOut,
  Pin,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { auth, googleAuthProvider, signInWithPopup } from '../lib/firebase';
import type {
  BillingOrderRecord,
  CasinoCashoutRequest,
  OperatorNotice,
  OperatorNoticeCategory,
} from '../game/billing';
import {
  ServerCompensationRecord,
  formatPresentRewardSummary,
} from '../game/loginBonusAndPresents';
import {
  ANTICHEAT_SIGNAL_LABELS,
  AntiCheatReportStatus,
  ServerAntiCheatReport,
} from '../game/antiCheatGuard';

interface PlayerBillingSummary {
  playerKey: string;
  playerName: string;
  ownerUid: string | null;
  ownerEmail: string | null;
  totalPaidDollars: number;
  paidCount: number;
  openCount: number;
  canceledCount: number;
  lastOrderAt: string;
}

interface AdminAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
}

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
    uniquePayingPlayers?: number;
  };
  playerBillingSummaries?: PlayerBillingSummary[];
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
  notices?: OperatorNotice[];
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
  auditLog: AdminAuditEntry[];
}

type AdminSection =
  | 'overview'
  | 'notices'
  | 'orders'
  | 'cashouts'
  | 'compensations'
  | 'anticheat'
  | 'audit';

interface HiddenAdminConsoleModalProps {
  open: boolean;
  onClose: () => void;
  onOpsConfigUpdated?: () => void;
}

const NOTICE_CAT_LABELS: Record<OperatorNoticeCategory, string> = {
  important: '重要',
  update: 'アップデート',
  event: 'イベント',
  maintenance: 'メンテナンス',
};

function fmtIso(iso: string | null | undefined): string {
  if (!iso) return '—';
  return iso.slice(0, 19).replace('T', ' ');
}

function classifyAuditCategory(action: string): 'billing' | 'cashout' | 'notice' | 'comp' | 'security' | 'ops' {
  if (action.startsWith('BILLING_')) return 'billing';
  if (action.startsWith('CASHOUT_')) return 'cashout';
  if (action.startsWith('NOTICE_')) return 'notice';
  if (action.startsWith('COMPENSATION_')) return 'comp';
  if (action.includes('ANTICHEAT') || action.includes('ADMIN_LOGIN') || action.includes('BOOTSTRAP')) {
    return 'security';
  }
  return 'ops';
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number | null | undefined>>) {
  const esc = (v: unknown) => {
    const s = String(v ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [section, setSection] = useState<AdminSection>('overview');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Notices & Ops Config State
  const [noticeCategory, setNoticeCategory] = useState<OperatorNoticeCategory>('update');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [noticePinned, setNoticePinned] = useState(false);
  const [noticeBusy, setNoticeBusy] = useState(false);
  const [announcementDraft, setAnnouncementDraft] = useState('');
  const [cashoutEnabledDraft, setCashoutEnabledDraft] = useState(true);

  // Orders Management State
  const [orderSubView, setOrderSubView] = useState<'orders' | 'players'>('orders');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | 'paid' | 'open' | 'closed'>('all');
  const [orderNoteDrafts, setOrderNoteDrafts] = useState<Record<string, string>>({});

  // Cashouts Management State (Manual Review Only — NO auto-payout)
  const [cashoutFilter, setCashoutFilter] = useState<'pending' | 'all' | 'paid' | 'rejected'>('pending');
  const [cashoutSearch, setCashoutSearch] = useState('');
  const [transferInputs, setTransferInputs] = useState<Record<string, string>>({});
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});

  // Anti-cheat State
  const [antiCheatFilter, setAntiCheatFilter] = useState<'all' | 'open' | 'auto_clicker_tool' | 'rate_limit_exceeded'>('all');
  const [antiCheatNotes, setAntiCheatNotes] = useState<Record<string, string>>({});

  // Audit Log State
  const [auditFilter, setAuditFilter] = useState<'all' | 'billing' | 'cashout' | 'notice' | 'comp' | 'security' | 'ops'>('all');
  const [auditSearch, setAuditSearch] = useState('');

  // Compensation State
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
      setLastSyncedAt(new Date().toTimeString().slice(0, 8));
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

  const playerSpendByUidOrName = useMemo(() => {
    const map = new Map<string, number>();
    for (const ps of overview?.playerBillingSummaries || []) {
      if (ps.ownerUid) map.set(`uid:${ps.ownerUid}`, ps.totalPaidDollars);
      if (ps.ownerEmail) map.set(`email:${ps.ownerEmail.toLowerCase()}`, ps.totalPaidDollars);
      map.set(`name:${ps.playerName.toLowerCase()}`, ps.totalPaidDollars);
    }
    return map;
  }, [overview?.playerBillingSummaries]);

  const filteredOrders = useMemo(() => {
    const list = overview?.recentOrders || [];
    const q = orderSearch.trim().toLowerCase();
    return list.filter((o) => {
      if (orderStatusFilter === 'paid' && !(o.status === 'paid' || o.fulfilled)) return false;
      if (orderStatusFilter === 'open' && !(o.status === 'open' || o.status === 'paying')) return false;
      if (orderStatusFilter === 'closed' && !(o.status === 'canceled' || o.status === 'expired')) return false;
      if (!q) return true;
      return (
        o.orderId.toLowerCase().includes(q) ||
        o.playerName.toLowerCase().includes(q) ||
        o.productName.toLowerCase().includes(q) ||
        (o.ownerEmail || '').toLowerCase().includes(q) ||
        (o.ownerUid || '').toLowerCase().includes(q) ||
        (o.payerName || '').toLowerCase().includes(q)
      );
    });
  }, [overview?.recentOrders, orderSearch, orderStatusFilter]);

  const filteredCashouts = useMemo(() => {
    const list = overview?.cashouts || [];
    const q = cashoutSearch.trim().toLowerCase();
    return list.filter((c) => {
      if (cashoutFilter !== 'all' && c.status !== cashoutFilter) return false;
      if (!q) return true;
      return (
        c.cashoutId.toLowerCase().includes(q) ||
        c.playerName.toLowerCase().includes(q) ||
        c.karopayRecipient.toLowerCase().includes(q) ||
        (c.playerEmail || '').toLowerCase().includes(q) ||
        (c.playerUid || '').toLowerCase().includes(q)
      );
    });
  }, [overview?.cashouts, cashoutFilter, cashoutSearch]);

  const filteredAuditLogs = useMemo(() => {
    const list = overview?.auditLog || [];
    const q = auditSearch.trim().toLowerCase();
    return list.filter((entry) => {
      if (auditFilter !== 'all' && classifyAuditCategory(entry.action) !== auditFilter) return false;
      if (!q) return true;
      return (
        entry.actor.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.detail.toLowerCase().includes(q) ||
        entry.timestamp.toLowerCase().includes(q)
      );
    });
  }, [overview?.auditLog, auditFilter, auditSearch]);

  if (!open) return null;

  const setOk = (text: string) => setFeedback({ type: 'ok', text });
  const setErr = (text: string) => setFeedback({ type: 'err', text });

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

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || noticeBusy) return;
    setFeedback(null);
    setNoticeBusy(true);
    try {
      const res = await fetch('/api/admin/notices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          category: noticeCategory,
          title: noticeTitle,
          body: noticeBody,
          pinned: noticePinned,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setErr(data?.error || 'お知らせの公開に失敗しました。');
        return;
      }
      setNoticeTitle('');
      setNoticeBody('');
      setNoticePinned(false);
      setOk(`お知らせ「${data.notice.title}」を公開しました。`);
      onOpsConfigUpdated?.();
      await fetchOverview(adminToken);
    } finally {
      setNoticeBusy(false);
    }
  };

  const handleToggleNoticePin = async (notice: OperatorNotice) => {
    if (!adminToken) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/notices/${encodeURIComponent(notice.id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ pinned: !notice.pinned }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setErr(data?.error || '固定状態の更新に失敗しました。');
      return;
    }
    setOk(notice.pinned ? '固定表示を解除しました。' : 'お知らせを先頭に固定しました。');
    onOpsConfigUpdated?.();
    await fetchOverview(adminToken);
  };

  const handleDeleteNotice = async (noticeId: string) => {
    if (!adminToken) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/notices/${encodeURIComponent(noticeId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setErr(data?.error || 'お知らせの削除に失敗しました。');
      return;
    }
    setOk('お知らせを削除しました。');
    onOpsConfigUpdated?.();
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
      setErr(data?.error || '設定保存に失敗しました。');
      return;
    }
    setOk('速報バナーおよび手動換金受付設定を更新しました。');
    onOpsConfigUpdated?.();
    await fetchOverview(adminToken);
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
      setErr(data?.error || '更新に失敗しました。');
      return;
    }
    setOk(
      decision === 'paid'
        ? `${cashoutId} をKaroPay手動送金完了として記録しました。`
        : `${cashoutId} を却下しました（プレイヤーはカジノ画面からコイン返還を受け取れます）。`
    );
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
      setErr(data?.error || 'KaroPay照会に失敗しました。');
      return;
    }
    setOk(`注文 ${orderId} の最新ステータスを確認しました: ${data.order.status}`);
    await fetchOverview(adminToken);
  };

  const handleSaveOrderNote = async (orderId: string) => {
    if (!adminToken) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/billing/${encodeURIComponent(orderId)}/note`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ adminNote: orderNoteDrafts[orderId] ?? '' }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setErr(data?.error || '運営メモの保存に失敗しました。');
      return;
    }
    setOk(`注文 ${orderId} の管理メモを保存しました。`);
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
        setErr(data?.error || '補填の配布に失敗しました。');
        return;
      }
      setOk(
        compScope === 'all'
          ? `全員宛に補填「${data.compensation.title}」を配布しました。`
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
      setErr('補填送信中に通信エラーが発生しました。');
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
      setErr(data?.error || '補填の取消に失敗しました。');
      return;
    }
    setOk(`補填 ${compId} を配布取消にしました。`);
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
      setErr(data?.error || '監視報告の更新に失敗しました。');
      return;
    }
    setOk(`監視報告 ${reportId} の対応ステータスを更新しました。`);
    await fetchOverview(adminToken);
  };

  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ReactNode;
    count?: number;
    urgent?: boolean;
  }> = [
    { id: 'overview', label: 'ダッシュボード', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    {
      id: 'notices',
      label: 'お知らせ管理',
      icon: <Bell className="w-4 h-4 shrink-0" />,
      count: (overview?.notices || []).length,
    },
    {
      id: 'orders',
      label: '課金管理・履歴',
      icon: <CreditCard className="w-4 h-4 shrink-0" />,
      count: overview?.billingSummary.totalOrders || 0,
    },
    {
      id: 'cashouts',
      label: 'KaroPay手動換金',
      icon: <Wallet className="w-4 h-4 shrink-0" />,
      count: overview?.cashoutSummary.pendingCount || 0,
      urgent: (overview?.cashoutSummary.pendingCount || 0) > 0,
    },
    {
      id: 'compensations',
      label: '補填配布',
      icon: <Gift className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'anticheat',
      label: '連打監視・共有',
      icon: <ShieldAlert className="w-4 h-4 shrink-0" />,
      count: overview?.antiCheatSummary?.unresolved || 0,
      urgent: (overview?.antiCheatSummary?.unresolved || 0) > 0,
    },
    {
      id: 'audit',
      label: '監査・操作ログ',
      icon: <FileText className="w-4 h-4 shrink-0" />,
      count: (overview?.auditLog || []).length,
    },
  ];

  const sectionTitleMap: Record<AdminSection, string> = {
    overview: '運営ダッシュボード',
    notices: '運営からのお知らせ・配信設定',
    orders: '課金管理（全プレイヤー注文・集計）',
    cashouts: 'KaroPay手動換金管理（自動換金なし）',
    compensations: '補填配布（全員 / 個別）',
    anticheat: '連打監視・運営内部共有',
    audit: '監査・全操作ログ管理',
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-7xl h-[94dvh] flex flex-col rounded-xl border border-slate-800 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-4 border-b border-slate-800 bg-slate-900 px-5 py-3 shrink-0">
          <div className="min-w-0 flex items-center gap-3">
            <span className="text-sm sm:text-base font-bold text-white whitespace-nowrap">
              Aetheria 運営管理コンソール
            </span>
            {overview && (
              <span className="hidden sm:inline text-xs text-slate-400 truncate">
                非公開・管理者専用 · {sectionTitleMap[section]}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {overview && (
              <>
                <span className="hidden md:inline text-xs text-slate-400 font-mono tabular-nums mr-1">
                  {overview.actor} {lastSyncedAt ? `· 更新 ${lastSyncedAt}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => adminToken && void fetchOverview(adminToken)}
                  disabled={loading}
                  className="min-h-[36px] px-3 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>再読込</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminToken(null);
                    setOverview(null);
                  }}
                  className="min-h-[36px] px-3 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>ログアウト</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="閉じる"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Auth Gate vs Authenticated Workspace */}
        {!overview ? (
          <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
            <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-white">管理者本人確認</h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  この管理画面は通常プレイヤーには一切表示されません。管理者Googleアカウント、またはサーバー管理パスコードでログインしてください。
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleFirebaseAdminSignIn}
                className="min-h-[44px] w-full rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm cursor-pointer transition-colors"
              >
                Google 管理者アカウントで認証する
              </button>

              <div className="border-t border-slate-800 pt-4">
                {authStatus?.bootstrapRequired ? (
                  <form onSubmit={handleBootstrapPasscode} className="space-y-3">
                    <div className="text-xs font-semibold text-amber-300">
                      初回セットアップ：管理者パスコード設定（10文字以上）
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
                      className="min-h-[42px] w-full rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
                    >
                      初回登録してログイン
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handlePasscodeLogin} className="space-y-3">
                    <div className="text-xs font-semibold text-slate-300">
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
                      className="min-h-[42px] w-full rounded-lg bg-slate-100 hover:bg-white text-slate-950 font-bold text-sm cursor-pointer"
                    >
                      パスコード認証で入る
                    </button>
                  </form>
                )}
              </div>

              {authError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200 font-medium">
                  {authError}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
            {/* Sidebar Navigation */}
            <aside className="lg:w-60 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900/60 shrink-0 overflow-x-auto lg:overflow-y-auto">
              <nav className="flex lg:flex-col p-2.5 gap-1">
                {navItems.map((item) => {
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSection(item.id)}
                      className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        active
                          ? 'bg-slate-800 text-white border border-slate-700'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-transparent'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {item.icon}
                        <span>{item.label}</span>
                      </span>
                      {typeof item.count === 'number' && item.count > 0 && (
                        <span
                          className={`text-[11px] font-mono tabular-nums ${
                            item.urgent ? 'text-rose-400 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="hidden lg:block border-t border-slate-800 p-4 space-y-2 text-[11px] text-slate-400">
                <div className="font-semibold text-slate-300">運用ポリシー確認</div>
                <div>· 換金レート: 1,000コイン = $1</div>
                <div>· 自動換金: 無効（手動送金のみ）</div>
                <div>· 換金申請: ログイン必須</div>
                <div>· 全操作・課金ログを永続記録</div>
              </div>
            </aside>

            {/* Main Viewport */}
            <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 space-y-6 bg-slate-950">
              {feedback && (
                <div
                  className={`rounded-lg border px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-3 ${
                    feedback.type === 'ok'
                      ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-950/35 text-rose-200'
                  }`}
                >
                  <span>{feedback.text}</span>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* === 1. OVERVIEW === */}
              {section === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 tabular-nums">
                    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
                      <div className="text-xs text-slate-400">オンライン接続数</div>
                      <div className="text-2xl font-bold text-white mt-1 font-mono">
                        {overview.onlinePlayers} 名
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        ルーム数: {Object.keys(overview.roomCounts || {}).length}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
                      <div className="text-xs text-slate-400">KaroPay 確定売上</div>
                      <div className="text-2xl font-bold text-emerald-400 mt-1 font-mono">
                        ${overview.billingSummary.totalRevenueDollars.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        完了 {overview.billingSummary.paidOrdersCount}件 · 課金者{' '}
                        {overview.billingSummary.uniquePayingPlayers ?? 0}名 · 未決済{' '}
                        {overview.billingSummary.openOrdersCount}件
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
                      <div className="text-xs text-slate-400">未処理KaroPay換金（手動）</div>
                      <div
                        className={`text-2xl font-bold mt-1 font-mono ${
                          overview.cashoutSummary.pendingCount > 0 ? 'text-amber-400' : 'text-white'
                        }`}
                      >
                        {overview.cashoutSummary.pendingCount} 件 / $
                        {overview.cashoutSummary.pendingDollars.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        送金済累計: ${overview.cashoutSummary.paidDollars.toLocaleString()} · 受付{' '}
                        {overview.opsConfig.cashoutEnabled ? '有効' : '停止中'}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
                      <div className="text-xs text-slate-400">監視・セキュリティ</div>
                      <div className="text-2xl font-bold text-white mt-1 font-mono">
                        未対応 {overview.antiCheatSummary?.unresolved || 0} 件
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        認証拒否 {overview.securityMetrics.failedAdminAuthAttempts} · 頻度制限{' '}
                        {overview.securityMetrics.rateLimitHits}
                      </div>
                    </div>
                  </div>

                  {/* Quick Queues */}
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    <section className="rounded-lg border border-slate-800 bg-slate-900 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white">送金待ちのKaroPay換金申請</h3>
                        <button
                          type="button"
                          onClick={() => {
                            setCashoutFilter('pending');
                            setSection('cashouts');
                          }}
                          className="text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
                        >
                          すべて管理 →
                        </button>
                      </div>
                      {overview.cashouts.filter((c) => c.status === 'pending').length === 0 ? (
                        <div className="py-6 text-center text-xs text-slate-400">
                          現在、未処理の換金申請はありません。
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-800 text-xs">
                          {overview.cashouts
                            .filter((c) => c.status === 'pending')
                            .slice(0, 5)
                            .map((c) => (
                              <div key={c.cashoutId} className="py-2.5 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-semibold text-white truncate">
                                    {c.playerName}{' '}
                                    <span className="text-slate-400 font-normal">
                                      ({c.playerEmail || c.playerUid || 'アカウント記録なし'})
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-slate-400 font-mono">
                                    受取先: {c.karopayRecipient} · {fmtIso(c.createdAt)}
                                  </div>
                                </div>
                                <div className="text-right font-mono tabular-nums shrink-0">
                                  <div className="font-bold text-amber-300">${c.karopayDollars.toLocaleString()}</div>
                                  <div className="text-[11px] text-slate-400">{c.coinAmount.toLocaleString()}枚</div>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </section>

                    <section className="rounded-lg border border-slate-800 bg-slate-900 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white">直近の課金注文（全プレイヤー）</h3>
                        <button
                          type="button"
                          onClick={() => setSection('orders')}
                          className="text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
                        >
                          課金管理へ →
                        </button>
                      </div>
                      {overview.recentOrders.length === 0 ? (
                        <div className="py-6 text-center text-xs text-slate-400">
                          課金注文履歴はまだありません。
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-800 text-xs">
                          {overview.recentOrders.slice(0, 5).map((o) => (
                            <div key={o.orderId} className="py-2.5 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-semibold text-white truncate">
                                  {o.playerName} · {o.productName}
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono truncate">
                                  {o.ownerEmail || o.ownerUid || 'ゲスト'} · {fmtIso(o.createdAt)}
                                </div>
                              </div>
                              <div className="text-right font-mono tabular-nums shrink-0">
                                <div className="font-bold text-emerald-400">${o.amount.toLocaleString()}</div>
                                <div className="text-[11px] text-slate-400">
                                  {o.fulfilled ? '付与済' : o.status}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>

                  {/* Latest Audit Preview */}
                  <section className="rounded-lg border border-slate-800 bg-slate-900 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">最新の監査・操作ログ</h3>
                      <button
                        type="button"
                        onClick={() => setSection('audit')}
                        className="text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
                      >
                        全ログを見る →
                      </button>
                    </div>
                    <div className="divide-y divide-slate-800 text-xs font-mono">
                      {overview.auditLog.slice(0, 8).map((log) => (
                        <div key={log.id} className="py-2 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                          <span className="text-slate-500 tabular-nums shrink-0">{fmtIso(log.timestamp)}</span>
                          <span className="text-sky-300 font-semibold shrink-0">{log.action}</span>
                          <span className="text-slate-400 shrink-0">{log.actor}</span>
                          <span className="text-slate-200 font-sans">{log.detail}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {/* === 2. NOTICES & OPS CONFIG === */}
              {section === 'notices' && (
                <div className="space-y-6">
                  {/* Create New Notice */}
                  <form
                    onSubmit={handlePublishNotice}
                    className="rounded-lg border border-slate-800 bg-slate-900 p-5 space-y-4"
                  >
                    <h3 className="text-sm font-bold text-white">新規「運営からのお知らせ」を公開</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">カテゴリ</label>
                        <select
                          value={noticeCategory}
                          onChange={(e) => setNoticeCategory(e.target.value as OperatorNoticeCategory)}
                          className="w-full min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-xs text-white"
                        >
                          <option value="important">重要</option>
                          <option value="update">アップデート</option>
                          <option value="event">イベント</option>
                          <option value="maintenance">メンテナンス</option>
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-semibold text-slate-300 mb-1">タイトル（最大80文字）</label>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={noticeTitle}
                          onChange={(e) => setNoticeTitle(e.target.value)}
                          placeholder="例: メンテナンス完了および新イベント開催のお知らせ"
                          className="w-full min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">本文（改行可・最大1500文字）</label>
                      <textarea
                        required
                        rows={4}
                        maxLength={1500}
                        value={noticeBody}
                        onChange={(e) => setNoticeBody(e.target.value)}
                        placeholder="プレイヤー向けの詳細な案内文を入力してください。"
                        className="w-full p-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white leading-relaxed"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={noticePinned}
                          onChange={(e) => setNoticePinned(e.target.checked)}
                          className="w-4 h-4 accent-amber-400"
                        />
                        <span>一覧の先頭に固定表示する</span>
                      </label>
                      <button
                        type="submit"
                        disabled={noticeBusy}
                        className="min-h-[40px] px-5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-xs font-bold cursor-pointer"
                      >
                        {noticeBusy ? '公開中...' : 'お知らせを公開する'}
                      </button>
                    </div>
                  </form>

                  {/* Published Notices List */}
                  <section className="rounded-lg border border-slate-800 bg-slate-900 overflow-hidden">
                    <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">公開中のお知らせ一覧 ({(overview.notices || []).length}件)</h3>
                    </div>
                    {(overview.notices || []).length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-400">
                        公開中のお知らせはありません。
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-800">
                        {(overview.notices || []).map((n) => (
                          <div key={n.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
                                <span className="font-semibold text-amber-300">
                                  {NOTICE_CAT_LABELS[n.category] || n.category}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">{fmtIso(n.publishedAt)}</span>
                                {n.pinned && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-sky-300 font-semibold">先頭固定中</span>
                                  </>
                                )}
                              </div>
                              <div className="text-sm font-bold text-white">{n.title}</div>
                              <p className="text-xs text-slate-300 whitespace-pre-wrap line-clamp-3">{n.body}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => void handleToggleNoticePin(n)}
                                className="min-h-[34px] px-3 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Pin className="w-3.5 h-3.5" />
                                <span>{n.pinned ? '固定解除' : '固定'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteNotice(n.id)}
                                className="min-h-[34px] px-3 rounded-lg border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/50 text-xs font-semibold text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>削除</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Top Ticker Banner & Cashout Toggle */}
                  <section className="rounded-lg border border-slate-800 bg-slate-900 p-5 space-y-4">
                    <h3 className="text-sm font-bold text-white">上部速報バナー・換金受付設定</h3>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        ゲーム画面上部 速報バナー（空欄で非表示・クリックでお知らせモーダルを開く）
                      </label>
                      <input
                        type="text"
                        maxLength={180}
                        value={announcementDraft}
                        onChange={(e) => setAnnouncementDraft(e.target.value)}
                        placeholder="例: 本日22:00よりイベント開催！詳細はお知らせをご確認ください。"
                        className="w-full min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                      />
                    </div>
                    <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cashoutEnabledDraft}
                        onChange={(e) => setCashoutEnabledDraft(e.target.checked)}
                        className="w-4 h-4 accent-emerald-400"
                      />
                      <span>
                        ログイン済みプレイヤーからのKaroPay手動換金申請を受け付ける（自動送金は行われません）
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => void handleSaveOpsConfig()}
                      className="min-h-[40px] px-5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      配信・受付設定を保存
                    </button>
                  </section>
                </div>
              )}

              {/* === 3. BILLING ORDERS & PER-PLAYER SPENDING === */}
              {section === 'orders' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setOrderSubView('orders')}
                        className={`min-h-[34px] px-3 rounded-md text-xs font-semibold cursor-pointer ${
                          orderSubView === 'orders'
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        注文一覧 ({overview.recentOrders.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderSubView('players')}
                        className={`min-h-[34px] px-3 rounded-md text-xs font-semibold cursor-pointer ${
                          orderSubView === 'players'
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        プレイヤー別課金集計 ({(overview.playerBillingSummaries || []).length})
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        downloadCsv(
                          `aetheria-billing-orders-${new Date().toISOString().slice(0, 10)}.csv`,
                          ['注文ID', '作成日時', 'プレイヤー名', 'メール', 'UID', '商品名', '金額($)', 'ステータス', '付与済', 'KaroPay送金ID', '運営メモ'],
                          filteredOrders.map((o) => [
                            o.orderId,
                            o.createdAt,
                            o.playerName,
                            o.ownerEmail || '',
                            o.ownerUid || '',
                            o.productName,
                            o.amount,
                            o.status,
                            o.fulfilled ? 'YES' : 'NO',
                            o.transferId || '',
                            o.adminNote || '',
                          ])
                        )
                      }
                      className="min-h-[36px] px-3 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>課金CSV出力</span>
                    </button>
                  </div>

                  {orderSubView === 'orders' ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex-1 min-w-[220px]">
                          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={orderSearch}
                            onChange={(e) => setOrderSearch(e.target.value)}
                            placeholder="プレイヤー名・メール・UID・注文ID・商品名で検索"
                            className="w-full min-h-[38px] pl-9 pr-3 rounded-lg border border-slate-800 bg-slate-900 text-xs text-white"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          {(
                            [
                              { id: 'all', label: 'すべて' },
                              { id: 'paid', label: '決済完了' },
                              { id: 'open', label: '未決済' },
                              { id: 'closed', label: '取消/期限切' },
                            ] as const
                          ).map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => setOrderStatusFilter(st.id)}
                              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                                orderStatusFilter === st.id
                                  ? 'bg-sky-500 text-slate-950'
                                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                              }`}
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-lg border border-slate-800 bg-slate-900 overflow-x-auto">
                        {filteredOrders.length === 0 ? (
                          <div className="p-8 text-center text-xs text-slate-400">
                            条件に一致する課金注文はありません。
                          </div>
                        ) : (
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-slate-800 text-slate-400">
                                <th className="py-2.5 px-3 font-semibold">日時 / 注文ID</th>
                                <th className="py-2.5 px-3 font-semibold">プレイヤー / アカウント</th>
                                <th className="py-2.5 px-3 font-semibold">商品</th>
                                <th className="py-2.5 px-3 font-semibold text-right">金額</th>
                                <th className="py-2.5 px-3 font-semibold">状態</th>
                                <th className="py-2.5 px-3 font-semibold">運営メモ・照会</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/80">
                              {filteredOrders.map((o) => {
                                const noteVal = orderNoteDrafts[o.orderId] ?? o.adminNote ?? '';
                                return (
                                  <tr key={o.orderId} className="hover:bg-slate-800/40 align-top">
                                    <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">
                                      <div className="text-slate-200">{fmtIso(o.createdAt)}</div>
                                      <div className="text-[11px] text-slate-500">{o.orderId}</div>
                                    </td>
                                    <td className="py-3 px-3">
                                      <div className="font-semibold text-white">{o.playerName}</div>
                                      <div className="text-[11px] text-slate-400 font-mono">
                                        {o.ownerEmail || o.ownerUid || '未ログイン注文'}
                                      </div>
                                      {o.payerName && (
                                        <div className="text-[11px] text-sky-300">KaroPay支払者: {o.payerName}</div>
                                      )}
                                    </td>
                                    <td className="py-3 px-3 text-slate-200">{o.productName}</td>
                                    <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-amber-300 whitespace-nowrap">
                                      ${o.amount.toLocaleString()}
                                    </td>
                                    <td className="py-3 px-3 whitespace-nowrap">
                                      <span
                                        className={`font-semibold ${
                                          o.status === 'paid' || o.fulfilled
                                            ? 'text-emerald-400'
                                            : o.status === 'canceled' || o.status === 'expired'
                                            ? 'text-rose-400'
                                            : 'text-amber-300'
                                        }`}
                                      >
                                        {o.status === 'paid' || o.fulfilled
                                          ? o.fulfilled
                                            ? '完了・付与済'
                                            : '決済完了'
                                          : o.status}
                                      </span>
                                      {o.transferId && (
                                        <div className="text-[10px] font-mono text-slate-500">TX: {o.transferId}</div>
                                      )}
                                    </td>
                                    <td className="py-3 px-3">
                                      <div className="flex items-center gap-1.5 min-w-[240px]">
                                        <input
                                          type="text"
                                          value={noteVal}
                                          onChange={(e) =>
                                            setOrderNoteDrafts((prev) => ({ ...prev, [o.orderId]: e.target.value }))
                                          }
                                          placeholder="管理メモ"
                                          className="flex-1 min-h-[32px] px-2 rounded border border-slate-700 bg-slate-950 text-xs text-white"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => void handleSaveOrderNote(o.orderId)}
                                          className="min-h-[32px] px-2.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold whitespace-nowrap cursor-pointer"
                                        >
                                          保存
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => void handleAdminVerifyOrder(o.orderId)}
                                          className="min-h-[32px] px-2.5 rounded bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-200 font-semibold whitespace-nowrap cursor-pointer"
                                        >
                                          照会
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="rounded-lg border border-slate-800 bg-slate-900 overflow-x-auto">
                      {(overview.playerBillingSummaries || []).length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-400">
                          プレイヤー別の課金データはまだありません。
                        </div>
                      ) : (
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400">
                              <th className="py-2.5 px-3 font-semibold">プレイヤー名</th>
                              <th className="py-2.5 px-3 font-semibold">アカウント（メール / UID）</th>
                              <th className="py-2.5 px-3 font-semibold text-right">累計確定課金額</th>
                              <th className="py-2.5 px-3 font-semibold text-right">完了 / 未決済 / 取消</th>
                              <th className="py-2.5 px-3 font-semibold text-right">最終注文日時</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/80 tabular-nums">
                            {(overview.playerBillingSummaries || []).map((ps) => (
                              <tr key={ps.playerKey} className="hover:bg-slate-800/40">
                                <td className="py-3 px-3 font-semibold text-white">{ps.playerName}</td>
                                <td className="py-3 px-3 font-mono text-slate-400">
                                  {ps.ownerEmail || ps.ownerUid || '未ログイン'}
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400">
                                  ${ps.totalPaidDollars.toLocaleString()}
                                </td>
                                <td className="py-3 px-3 text-right font-mono text-slate-300">
                                  {ps.paidCount} / {ps.openCount} / {ps.canceledCount}
                                </td>
                                <td className="py-3 px-3 text-right font-mono text-slate-400">
                                  {fmtIso(ps.lastOrderAt)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* === 4. CASINO -> KAROPAY MANUAL CASHOUTS === */}
              {section === 'cashouts' && (
                <div className="space-y-4">
                  <div className="rounded-lg border border-amber-500/40 bg-amber-950/25 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="font-bold text-amber-300">
                        手動審査・手動送金専用（自動換金機能は無効・ログイン済みアカウントのみ申請可能）
                      </div>
                      <div className="text-slate-300">
                        固定レート: 1,000 カジノコイン = $1 KaroPay。KaroPay側で手動送金した後、「送金完了」を押してログに確定記録してください。
                      </div>
                    </div>
                    <a
                      href="https://karopay.karon.jp"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] px-3.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center whitespace-nowrap"
                    >
                      KaroPay管理画面を開く ↗
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={cashoutSearch}
                        onChange={(e) => setCashoutSearch(e.target.value)}
                        placeholder="申請者・メール・KaroPay受取先・申請IDで検索"
                        className="w-full min-h-[38px] pl-9 pr-3 rounded-lg border border-slate-800 bg-slate-900 text-xs text-white"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: 'pending', label: `送金待ち (${overview.cashoutSummary.pendingCount})` },
                          { id: 'paid', label: '送金完了' },
                          { id: 'rejected', label: '却下' },
                          { id: 'all', label: 'すべて' },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setCashoutFilter(st.id)}
                          className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                            cashoutFilter === st.id
                              ? 'bg-sky-500 text-slate-950'
                              : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredCashouts.length === 0 ? (
                    <div className="rounded-lg border border-slate-800 bg-slate-900 p-8 text-center text-xs text-slate-400">
                      該当する換金申請はありません。
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredCashouts.map((c) => {
                        const playerBillingTotal =
                          (c.playerUid && playerSpendByUidOrName.get(`uid:${c.playerUid}`)) ??
                          (c.playerEmail && playerSpendByUidOrName.get(`email:${c.playerEmail.toLowerCase()}`)) ??
                          playerSpendByUidOrName.get(`name:${c.playerName.toLowerCase()}`) ??
                          0;
                        return (
                          <div
                            key={c.cashoutId}
                            className="rounded-lg border border-slate-800 bg-slate-900 p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="space-y-1 text-xs">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-base font-bold text-amber-300 font-mono tabular-nums">
                                    ${c.karopayDollars.toLocaleString()}
                                  </span>
                                  <span className="text-slate-400 font-mono tabular-nums">
                                    ({c.coinAmount.toLocaleString()} コイン)
                                  </span>
                                  <span className="text-slate-600">·</span>
                                  <span className="font-bold text-white">受取先: {c.karopayRecipient}</span>
                                </div>
                                <div className="text-slate-300">
                                  申請者: <strong>{c.playerName}</strong> · ログイン確認:{' '}
                                  <span className="font-mono text-sky-300">
                                    {c.playerEmail || c.playerUid || '未記録（旧申請）'}
                                  </span>{' '}
                                  · このプレイヤーの累計課金:{' '}
                                  <strong className="font-mono text-emerald-400">
                                    ${playerBillingTotal.toLocaleString()}
                                  </strong>
                                </div>
                                <div className="text-[11px] font-mono text-slate-500">
                                  {c.cashoutId} · 申請日時 {fmtIso(c.createdAt)}
                                  {c.processedAt ? ` · 処理日時 ${fmtIso(c.processedAt)}` : ''}
                                  {c.transferId ? ` · 送金ID ${c.transferId}` : ''}
                                  {c.adminNote ? ` · メモ: ${c.adminNote}` : ''}
                                </div>
                              </div>
                              <span
                                className={`text-xs font-bold shrink-0 ${
                                  c.status === 'paid'
                                    ? 'text-emerald-400'
                                    : c.status === 'rejected'
                                    ? 'text-rose-400'
                                    : 'text-amber-300'
                                }`}
                              >
                                {c.status === 'paid'
                                  ? '手動送金完了'
                                  : c.status === 'rejected'
                                  ? '却下済（返還可）'
                                  : '手動審査・送金待ち'}
                              </span>
                            </div>

                            {c.status === 'pending' && (
                              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                                <input
                                  type="text"
                                  value={transferInputs[c.cashoutId] || ''}
                                  onChange={(e) =>
                                    setTransferInputs((p) => ({ ...p, [c.cashoutId]: e.target.value }))
                                  }
                                  placeholder="KaroPay送金ID (任意)"
                                  className="flex-1 min-w-[180px] min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-xs text-white"
                                />
                                <input
                                  type="text"
                                  value={noteInputs[c.cashoutId] || ''}
                                  onChange={(e) =>
                                    setNoteInputs((p) => ({ ...p, [c.cashoutId]: e.target.value }))
                                  }
                                  placeholder="運営メモ / 却下理由 (任意)"
                                  className="flex-1 min-w-[180px] min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-xs text-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => void handleCashoutDecision(c.cashoutId, 'paid')}
                                  className="min-h-[38px] px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                                >
                                  手動送金完了を記録
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleCashoutDecision(c.cashoutId, 'rejected')}
                                  className="min-h-[38px] px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                                >
                                  却下してコイン返還
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* === 5. COMPENSATIONS === */}
              {section === 'compensations' && (
                <div className="space-y-5">
                  <form
                    onSubmit={handleSendCompensation}
                    className="rounded-lg border border-slate-800 bg-slate-900 p-5 space-y-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">
                        運営補填を配布（プレゼントBOXへ送信）
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCompTitle('臨時メンテナンスのお詫び');
                            setCompMessage('臨時メンテナンスへのご協力ありがとうございます。お詫びをお受け取りください。');
                            setCompGold('500');
                            setCompStones('5');
                            setCompShards('10');
                            setCompCasinoCoins('0');
                            setCompGuildMedals('0');
                            setCompHiPotions('3');
                          }}
                          className="min-h-[32px] px-2.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-200 font-semibold cursor-pointer"
                        >
                          メンテお詫び雛形
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCompTitle('不具合修正の補填について');
                            setCompMessage('ご不便をおかけいたしました。補填アイテムをお送りします。');
                            setCompGold('1000');
                            setCompStones('10');
                            setCompShards('15');
                            setCompCasinoCoins('0');
                            setCompGuildMedals('3');
                            setCompHiPotions('5');
                          }}
                          className="min-h-[32px] px-2.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-200 font-semibold cursor-pointer"
                        >
                          不具合補填雛形
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-300">配布対象:</span>
                      <button
                        type="button"
                        data-testid="admin-comp-scope-all"
                        onClick={() => setCompScope('all')}
                        className={`min-h-[36px] px-3.5 rounded-lg font-bold cursor-pointer ${
                          compScope === 'all'
                            ? 'bg-amber-400 text-slate-950'
                            : 'border border-slate-700 bg-slate-950 text-slate-300'
                        }`}
                      >
                        全員に配布
                      </button>
                      <button
                        type="button"
                        data-testid="admin-comp-scope-individual"
                        onClick={() => setCompScope('individual')}
                        className={`min-h-[36px] px-3.5 rounded-lg font-bold cursor-pointer ${
                          compScope === 'individual'
                            ? 'bg-sky-400 text-slate-950'
                            : 'border border-slate-700 bg-slate-950 text-slate-300'
                        }`}
                      >
                        個人を指定して配布
                      </button>
                    </div>

                    {compScope === 'individual' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg border border-slate-800 bg-slate-950">
                        <div>
                          <label className="block font-semibold text-slate-300 mb-1">対象プレイヤー名</label>
                          <input
                            type="text"
                            value={compTargetName}
                            onChange={(e) => setCompTargetName(e.target.value)}
                            placeholder="例: アーク"
                            className="w-full min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-900 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-300 mb-1">対象Google UID（任意）</label>
                          <input
                            type="text"
                            value={compTargetUid}
                            onChange={(e) => setCompTargetUid(e.target.value)}
                            placeholder="任意"
                            className="w-full min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-900 text-sm text-white"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-slate-300 mb-1">補填タイトル</label>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={compTitle}
                          onChange={(e) => setCompTitle(e.target.value)}
                          className="w-full min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-300 mb-1">受取期限（日数・0で無期限）</label>
                        <input
                          type="number"
                          min={0}
                          max={365}
                          value={compExpiresDays}
                          onChange={(e) => setCompExpiresDays(e.target.value)}
                          className="w-full min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white tabular-nums"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">メッセージ</label>
                      <input
                        type="text"
                        maxLength={300}
                        value={compMessage}
                        onChange={(e) => setCompMessage(e.target.value)}
                        className="w-full min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                      {[
                        { label: 'ゴールド (G)', val: compGold, set: setCompGold },
                        { label: '強化魔石', val: compStones, set: setCompStones },
                        { label: '装備結晶', val: compShards, set: setCompShards },
                        { label: 'カジノコイン', val: compCasinoCoins, set: setCompCasinoCoins },
                        { label: 'ギルド勲章', val: compGuildMedals, set: setCompGuildMedals },
                        { label: 'ハイポーション', val: compHiPotions, set: setCompHiPotions },
                      ].map((field) => (
                        <div key={field.label}>
                          <label className="block font-semibold text-slate-400 mb-1">{field.label}</label>
                          <input
                            type="number"
                            min={0}
                            value={field.val}
                            onChange={(e) => field.set(e.target.value)}
                            className="w-full min-h-[36px] px-2.5 rounded-lg border border-slate-700 bg-slate-950 text-sm text-white tabular-nums"
                          />
                        </div>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={compSubmitting}
                      data-testid="admin-send-compensation-btn"
                      className="min-h-[42px] px-5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs cursor-pointer"
                    >
                      {compSubmitting
                        ? '送信中...'
                        : compScope === 'all'
                        ? '全プレイヤーへ補填を配布'
                        : '指定プレイヤーへ個別補填を配布'}
                    </button>
                  </form>

                  <section className="rounded-lg border border-slate-800 bg-slate-900 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-800 text-xs font-bold text-white">
                      配布済み補填履歴
                    </div>
                    {(overview.compensations || []).length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">配布済み補填はまだありません。</div>
                    ) : (
                      <div className="divide-y divide-slate-800">
                        {(overview.compensations || []).map((comp) => (
                          <div
                            key={comp.id}
                            className={`p-4 flex flex-wrap items-center justify-between gap-2 text-xs ${
                              comp.revoked ? 'opacity-55' : ''
                            }`}
                          >
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={comp.scope === 'all' ? 'text-amber-300 font-bold' : 'text-sky-300 font-bold'}>
                                  {comp.scope === 'all'
                                    ? '全員配布'
                                    : `個人: ${comp.targetPlayerName || comp.targetPlayerUid || '-'}`}
                                </span>
                                <span className="font-bold text-white">{comp.title}</span>
                                {comp.revoked && <span className="text-rose-400">（取消済）</span>}
                              </div>
                              <div className="text-amber-200 tabular-nums">{formatPresentRewardSummary(comp.rewards)}</div>
                              <div className="text-[11px] font-mono text-slate-500">
                                {comp.id} · {fmtIso(comp.createdAt)}
                              </div>
                            </div>
                            {!comp.revoked && (
                              <button
                                type="button"
                                onClick={() => void handleRevokeCompensation(comp.id)}
                                className="min-h-[34px] px-3 rounded-lg border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/50 text-rose-200 font-semibold cursor-pointer"
                              >
                                配布取消
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* === 6. ANTI-CHEAT INTERNAL MONITORING === */}
              {section === 'anticheat' && (
                <div className="space-y-4">
                  <div className="rounded-lg border border-rose-500/40 bg-rose-950/25 p-4 space-y-2 text-xs">
                    <div className="font-bold text-rose-300">運営内部限定・厳秘共有ルール（外部非公開）</div>
                    <ul className="space-y-1 text-slate-200 list-disc pl-4">
                      {(overview.operatorInternalPolicy || []).map((p) => (
                        <li key={p.id}>
                          <strong>{p.title}</strong>：{p.detail}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `全件 (${overview.antiCheatSummary?.total || 0})` },
                        { id: 'open', label: `未対応 (${overview.antiCheatSummary?.unresolved || 0})` },
                        { id: 'auto_clicker_tool', label: `連打ツール (${overview.antiCheatSummary?.autoClickerCount || 0})` },
                        { id: 'rate_limit_exceeded', label: `5秒200回超過 (${overview.antiCheatSummary?.rateLimitCount || 0})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setAntiCheatFilter(f.id)}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                          antiCheatFilter === f.id
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {(() => {
                    const list = (overview.antiCheatReports || []).filter((r) => {
                      if (antiCheatFilter === 'open') return r.status === 'open';
                      if (antiCheatFilter === 'auto_clicker_tool') return r.violationType === 'auto_clicker_tool';
                      if (antiCheatFilter === 'rate_limit_exceeded') return r.violationType === 'rate_limit_exceeded';
                      return true;
                    });
                    if (list.length === 0) {
                      return (
                        <div className="rounded-lg border border-slate-800 bg-slate-900 p-8 text-center text-xs text-slate-400">
                          該当する監視報告はありません。
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-3">
                        {list.map((rep) => (
                          <div key={rep.id} className="rounded-lg border border-slate-800 bg-slate-900 p-4 space-y-2.5 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="font-bold text-rose-300">
                                  {rep.violationType === 'auto_clicker_tool'
                                    ? '連打ツール検知'
                                    : '5秒間200回超過'}
                                </span>
                                <span className="text-slate-500 mx-2">·</span>
                                <span className="font-bold text-white">{rep.playerName}</span>
                                <span className="text-slate-400 font-mono ml-2">
                                  5秒内 {rep.metrics.windowCount5s}回 / 平均 {rep.metrics.meanIntervalMs}ms
                                </span>
                              </div>
                              <span className="font-mono text-[11px] text-slate-400">{fmtIso(rep.createdAt)}</span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              根拠: {rep.signals.map((s) => ANTICHEAT_SIGNAL_LABELS[s] || s).join(' / ')}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <input
                                type="text"
                                value={antiCheatNotes[rep.id] ?? rep.operatorNote ?? ''}
                                onChange={(e) =>
                                  setAntiCheatNotes((prev) => ({ ...prev, [rep.id]: e.target.value }))
                                }
                                placeholder="運営確認メモ"
                                className="flex-1 min-w-[180px] min-h-[34px] px-2.5 rounded border border-slate-700 bg-slate-950 text-xs text-white"
                              />
                              {(['reviewed', 'actioned', 'dismissed'] as const).map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => void handleUpdateAntiCheatStatus(rep.id, st, rep.operatorNote || '')}
                                  className="min-h-[34px] px-3 rounded border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
                                >
                                  {st === 'reviewed' ? '確認済' : st === 'actioned' ? '対処済' : '却下'}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* === 7. FULL AUDIT & OPERATION LOGS === */}
              {section === 'audit' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={auditSearch}
                        onChange={(e) => setAuditSearch(e.target.value)}
                        placeholder="操作者・アクション・詳細内容・日時でログ検索"
                        className="w-full min-h-[38px] pl-9 pr-3 rounded-lg border border-slate-800 bg-slate-900 text-xs text-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsv(
                          `aetheria-audit-log-${new Date().toISOString().slice(0, 10)}.csv`,
                          ['ID', '日時', 'カテゴリ', 'アクション', '実行者', '詳細'],
                          filteredAuditLogs.map((l) => [
                            l.id,
                            l.timestamp,
                            classifyAuditCategory(l.action),
                            l.action,
                            l.actor,
                            l.detail,
                          ])
                        )
                      }
                      className="min-h-[38px] px-3.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>監査ログCSV出力</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'すべて' },
                        { id: 'billing', label: '課金' },
                        { id: 'cashout', label: 'KaroPay換金' },
                        { id: 'notice', label: 'お知らせ' },
                        { id: 'comp', label: '補填' },
                        { id: 'security', label: '認証・監視' },
                        { id: 'ops', label: '運営設定' },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setAuditFilter(cat.id)}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                          auditFilter === cat.id
                            ? 'bg-sky-500 text-slate-950'
                            : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-slate-900 overflow-x-auto">
                    {filteredAuditLogs.length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-400">
                        該当する監査ログはありません。
                      </div>
                    ) : (
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="py-2.5 px-3 font-semibold whitespace-nowrap">日時</th>
                            <th className="py-2.5 px-3 font-semibold whitespace-nowrap">アクション</th>
                            <th className="py-2.5 px-3 font-semibold whitespace-nowrap">実行者</th>
                            <th className="py-2.5 px-3 font-semibold">詳細内容</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80">
                          {filteredAuditLogs.map((log) => (
                            <tr key={log.id} className="hover:bg-slate-800/40">
                              <td className="py-2.5 px-3 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                                {fmtIso(log.timestamp)}
                              </td>
                              <td className="py-2.5 px-3 font-mono font-semibold text-sky-300 whitespace-nowrap">
                                {log.action}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-slate-300 whitespace-nowrap">
                                {log.actor}
                              </td>
                              <td className="py-2.5 px-3 text-slate-200">{log.detail}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
};
