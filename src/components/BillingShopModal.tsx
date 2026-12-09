import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Crown,
  ExternalLink,
  Gem,
  Package,
  Receipt,
  Sparkles,
  Ticket,
} from 'lucide-react';
import {
  BillingOrderRecord,
  BillingProductDefinition,
  isSafeKaroPayCheckoutUrl,
} from '../game/billing';
import type { PlayerState } from '../game/rules';

function renderProductIcon(iconKey: string): React.ReactNode {
  const cls = 'w-5 h-5';
  switch (iconKey) {
    case 'PACK':
      return <Package className={cls} />;
    case 'STONE':
      return <Gem className={cls} />;
    case 'CASINO':
      return <Coins className={cls} />;
    case 'LEGEND':
      return <Sparkles className={cls} />;
    case 'VIP':
    case 'ROYAL_VIP':
      return <Crown className={cls} />;
    case 'PASS':
      return <Ticket className={cls} />;
    default:
      return <Gem className={cls} />;
  }
}

export interface BillingServerConfig {
  configured: boolean;
  authMode: 'api_key' | 'receive_code' | 'none';
  catalog: BillingProductDefinition[];
  manageUrl: string;
}

export interface BillingNotice {
  type: 'info' | 'success' | 'warning' | 'error';
  text: string;
}

interface BillingShopModalProps {
  open: boolean;
  onClose: () => void;
  onBackToMenu?: () => void;
  player: PlayerState;
  config: BillingServerConfig;
  orders: BillingOrderRecord[];
  activeOrder: BillingOrderRecord | null;
  busyKey: string | null;
  notice: BillingNotice | null;
  onCreateOrder: (productId: string) => void;
  onVerifyOrder: (orderId: string) => void;
  onCancelOrder: (orderId: string) => void;
  onRefreshOrders: () => void;
}

const ACCENT_BORDER: Record<BillingProductDefinition['accent'], string> = {
  amber: 'border-amber-500/50 bg-slate-900',
  sky: 'border-sky-500/45 bg-slate-900',
  emerald: 'border-emerald-500/45 bg-slate-900',
  purple: 'border-purple-500/45 bg-slate-900',
};

const ACCENT_BUTTON: Record<BillingProductDefinition['accent'], string> = {
  amber: 'bg-amber-500 hover:bg-amber-400 text-slate-950',
  sky: 'bg-sky-500 hover:bg-sky-400 text-slate-950',
  emerald: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950',
  purple: 'bg-purple-500 hover:bg-purple-400 text-white',
};

const STATUS_META: Record<
  BillingOrderRecord['status'],
  { label: string; colorClass: string }
> = {
  open: { label: '支払い待ち', colorClass: 'text-amber-300 border-amber-500/40 bg-amber-950/60' },
  paying: { label: '決済処理中', colorClass: 'text-sky-300 border-sky-500/40 bg-sky-950/60' },
  paid: { label: '決済完了', colorClass: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/60' },
  expired: { label: '期限切れ', colorClass: 'text-slate-400 border-slate-700 bg-slate-900' },
  canceled: { label: 'キャンセル', colorClass: 'text-rose-300 border-rose-500/40 bg-rose-950/50' },
};

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const BillingShopModal: React.FC<BillingShopModalProps> = ({
  open,
  onClose,
  onBackToMenu,
  player,
  config,
  orders,
  activeOrder,
  busyKey,
  notice,
  onCreateOrder,
  onVerifyOrder,
  onCancelOrder,
  onRefreshOrders,
}) => {
  const [tab, setTab] = useState<'packs' | 'vip' | 'history'>('packs');

  const packProducts = useMemo(
    () => config.catalog.filter((p) => !p.rewards.vipPass),
    [config.catalog]
  );
  const vipProducts = useMemo(
    () => config.catalog.filter((p) => Boolean(p.rewards.vipPass)),
    [config.catalog]
  );
  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'open' || o.status === 'paying').length,
    [orders]
  );

  if (!open) return null;

  const claimedSet = new Set(player.claimedOrderIds || []);
  const displayedProducts = tab === 'vip' ? vipProducts : packProducts;
  const safeManageUrl = config.manageUrl.startsWith('https://karopay.karon.jp')
    ? config.manageUrl
    : 'https://karopay.karon.jp/subscriptions';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-2xl border border-amber-500/45 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-amber-300 flex items-center gap-2">
              <Gem className="w-5 h-5 shrink-0" />
              <span className="truncate">エセリア課金ショップ（KaroPay）</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              KaroPay決済完了後にサーバー照合を行い、ゲーム内報酬とVIP特権を安全に付与します
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onBackToMenu && (
              <button
                type="button"
                onClick={onBackToMenu}
                className="min-h-[44px] px-3 rounded-xl border border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>戻る</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm shrink-0 cursor-pointer"
              aria-label="閉じる"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Player Wallet Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-b border-slate-800 bg-slate-900/70 px-4 py-2.5 text-xs tabular-nums">
          <div className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-slate-400">所持Gold</span>
            <span className="font-bold text-amber-300">{player.gold.toLocaleString()} G</span>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-slate-400">精錬強化石</span>
            <span className="font-bold text-sky-300">{player.stones.toLocaleString()} 個</span>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-slate-400">武具の欠片</span>
            <span className="font-bold text-purple-300">{(player.equipShards || 0).toLocaleString()} 個</span>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-slate-400">カジノコイン</span>
            <span className="font-bold text-emerald-300">{(player.casinoCoins || 0).toLocaleString()} 枚</span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {/* Active VIP Status Banner */}
          {player.vipPass?.active && (
            <div className="rounded-xl border border-amber-500/50 bg-amber-950/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm">
                <div className="font-extrabold text-amber-300 flex items-center gap-1.5">
                  <Crown className="w-4 h-4 shrink-0" />
                  <span>{player.vipPass.planName} 有効中</span>
                </div>
                <div className="text-slate-300 text-xs mt-0.5 tabular-nums">
                  モンスター討伐時の獲得Gold +{player.vipPass.goldBonusPct}% / 獲得EXP +{player.vipPass.expBonusPct}% が自動適用されています
                </div>
              </div>
              <a
                href={safeManageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] inline-flex items-center gap-1 px-3 rounded-lg border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-xs font-bold"
              >
                <span>KaroPayサブスク管理</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Server Config Notice (No API key input in UI!) */}
          {!config.configured && (
            <div className="rounded-xl border border-rose-500/45 bg-rose-950/40 px-3.5 py-3 text-xs sm:text-sm space-y-1">
              <div className="font-bold text-rose-200">
                KaroPay決済キーがサーバー環境変数に設定されていません
              </div>
              <p className="text-slate-300 leading-relaxed">
                決済を有効にするには、管理者が環境変数（Settings → Secrets）に{' '}
                <code className="px-1 py-0.5 rounded bg-slate-900 text-amber-300 font-mono text-xs">
                  KAROPAY_API_KEY
                </code>{' '}
                （または{' '}
                <code className="px-1 py-0.5 rounded bg-slate-900 text-sky-300 font-mono text-xs">
                  KAROPAY_RECEIVE_CODE
                </code>
                ）を設定してください。設定後、すぐに決済ボタンが有効になります。
              </p>
            </div>
          )}

          {/* Action Feedback Banner */}
          {notice && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-semibold ${
                notice.type === 'success'
                  ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                  : notice.type === 'error'
                  ? 'border-rose-500/50 bg-rose-950/50 text-rose-200'
                  : notice.type === 'warning'
                  ? 'border-amber-500/50 bg-amber-950/50 text-amber-200'
                  : 'border-sky-500/50 bg-sky-950/50 text-sky-200'
              }`}
            >
              {notice.text}
            </div>
          )}

          {/* Active Pending Order Panel */}
          {activeOrder && (activeOrder.status === 'open' || activeOrder.status === 'paying') && (
            <div className="rounded-xl border-2 border-amber-400/70 bg-slate-900 p-3.5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-amber-300">
                    進行中のKaroPay決済セッション
                  </div>
                  <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                    {activeOrder.productName}
                    <span className="ml-2 text-amber-300 tabular-nums">
                      ${activeOrder.amount.toLocaleString()}
                      {activeOrder.mode === 'subscription' ? ' / 月' : ''}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 font-mono">
                    注文ID: {activeOrder.orderId} ・ 有効期限: {formatDateTime(activeOrder.expiresAt)}
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded border text-xs font-bold ${
                    STATUS_META[activeOrder.status].colorClass
                  }`}
                >
                  {STATUS_META[activeOrder.status].label}
                </span>
              </div>

              <div className="text-xs text-slate-300 leading-relaxed">
                1. 下のボタンからKaroPay決済ページを開き、お支払いを完了してください。
                <br />
                2. お支払い完了後、この画面に戻って「支払い完了を確認して受け取る」を押すと報酬が付与されます。
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isSafeKaroPayCheckoutUrl(activeOrder.checkoutUrl) && (
                  <a
                    href={activeOrder.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm"
                  >
                    <span>KaroPay決済ページを開く</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => onVerifyOrder(activeOrder.orderId)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {busyKey === `verify:${activeOrder.orderId}`
                      ? '照会中...'
                      : '支払い完了を確認して受け取る'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={busyKey !== null}
                  onClick={() => onCancelOrder(activeOrder.orderId)}
                  className="min-h-[44px] inline-flex items-center justify-center px-3 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 font-bold text-xs"
                >
                  {busyKey === `cancel:${activeOrder.orderId}` ? '取消中...' : '注文を取り消す'}
                </button>
              </div>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <button
              type="button"
              onClick={() => setTab('packs')}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors inline-flex items-center gap-1.5 ${
                tab === 'packs'
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>パック・ロイヤルパス</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('vip')}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors inline-flex items-center gap-1.5 ${
                tab === 'vip'
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Crown className="w-4 h-4" />
              <span>月額・VIPパス</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('history');
                onRefreshOrders();
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors inline-flex items-center gap-1.5 ${
                tab === 'history'
                  ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>購入履歴</span>
              {pendingOrdersCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[11px] font-extrabold tabular-nums">
                  {pendingOrdersCount}
                </span>
              )}
            </button>
          </div>

          {/* Product Grid */}
          {tab !== 'history' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {displayedProducts.map((product) => {
                const isCreating = busyKey === `create:${product.id}`;
                return (
                  <div
                    key={product.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${ACCENT_BORDER[product.accent]}`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-9 h-9 rounded-lg border border-slate-700/80 bg-slate-950 text-amber-300 flex items-center justify-center shrink-0">
                            {renderProductIcon(product.icon)}
                          </span>
                          <div className="min-w-0">
                            <div className="font-extrabold text-sm sm:text-base text-white leading-snug">
                              {product.name}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {product.mode === 'subscription' ? '月額定期課金 (KaroPay)' : '買い切りパック (KaroPay)'}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <div className="text-lg font-black text-amber-300">
                            ${product.amount.toLocaleString()}
                          </div>
                          {product.mode === 'subscription' && (
                            <div className="text-[10px] text-amber-200/80">/ 毎月</div>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {product.shortDesc}
                      </p>

                      <ul className="space-y-1 pt-1 border-t border-slate-800 text-xs text-slate-200">
                        {product.rewardSummary.map((line, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-amber-400 shrink-0">•</span>
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={!config.configured || busyKey !== null}
                      onClick={() => onCreateOrder(product.id)}
                      className={`min-h-[44px] w-full rounded-xl px-4 py-2.5 font-extrabold text-xs sm:text-sm transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                        ACCENT_BUTTON[product.accent]
                      }`}
                    >
                      {isCreating
                        ? '決済セッション作成中...'
                        : !config.configured
                        ? 'KaroPay設定待ち'
                        : product.mode === 'subscription'
                        ? `KaroPayで月額契約する ($${product.amount.toLocaleString()}/月)`
                        : `KaroPayで購入する ($${product.amount.toLocaleString()})`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Order History Tab */}
          {tab === 'history' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-slate-400">
                  この端末から作成したKaroPay注文の履歴です。未受取の決済は右のボタンから照合・受取できます。
                </p>
                <button
                  type="button"
                  onClick={onRefreshOrders}
                  className="min-h-[38px] px-3 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-bold text-slate-200 shrink-0"
                >
                  更新
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-center text-xs text-slate-400">
                  まだ購入履歴はありません。
                </div>
              ) : (
                <div className="space-y-2">
                  {orders.map((order) => {
                    const statusMeta = STATUS_META[order.status];
                    const isClaimedLocally = claimedSet.has(order.orderId);
                    const canVerify =
                      order.status === 'open' ||
                      order.status === 'paying' ||
                      (order.status === 'paid' && !isClaimedLocally);

                    return (
                      <div
                        key={order.orderId}
                        className="rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-3 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-white">
                              {order.productName}
                            </span>
                            <span className="text-xs font-extrabold text-amber-300 tabular-nums">
                              ${order.amount.toLocaleString()}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded border text-[11px] font-bold ${statusMeta.colorClass}`}
                            >
                              {order.fulfilled && isClaimedLocally ? '受取済み' : statusMeta.label}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {order.orderId} ・ 作成 {formatDateTime(order.createdAt)}
                            {order.payerName ? ` ・ 支払者: ${order.payerName}` : ''}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {(order.status === 'open' || order.status === 'paying') &&
                            isSafeKaroPayCheckoutUrl(order.checkoutUrl) && (
                              <a
                                href={order.checkoutUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[38px] inline-flex items-center px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                              >
                                決済を開く ↗
                              </a>
                            )}
                          {canVerify && (
                            <button
                              type="button"
                              disabled={busyKey !== null}
                              onClick={() => onVerifyOrder(order.orderId)}
                              className="min-h-[38px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs"
                            >
                              {busyKey === `verify:${order.orderId}` ? '照会中...' : '確認・受取'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800 bg-slate-900 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>
            決済提供: KaroPay（KaroEarthゲーム内通貨決済）・金額と受取はすべてサーバーで検証されます
          </span>
          <a
            href={safeManageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-300 hover:text-sky-200 underline"
          >
            定期課金の確認・解約 (KaroPay) ↗
          </a>
        </div>
      </div>
    </div>
  );
};
