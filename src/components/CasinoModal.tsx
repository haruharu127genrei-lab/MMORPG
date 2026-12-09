import React, { useCallback, useEffect, useState } from 'react';
import {
  PlayerState,
  CASINO_COIN_BUY_RATE,
  CASINO_COIN_SELL_RATE,
  CASINO_SLOT_SYMBOLS,
  CASINO_PRIZES,
  CasinoSlotSymbol,
  CasinoRouletteBet,
  getCasinoSlotTripleOdds,
  getEquipmentRarityInfo,
  getEquipmentRarityFrameClass,
} from '../game/rules';
import {
  CASINO_KAROPAY_COINS_PER_DOLLAR,
  CASINO_KAROPAY_MAX_COINS,
  CASINO_KAROPAY_MIN_COINS,
  CasinoCashoutRequest,
} from '../game/billing';
import { auth } from '../lib/firebase';

const CASHOUT_IDS_STORAGE_KEY = 'aetheria_casino_cashout_ids_v1';

interface CasinoModalProps {
  player: PlayerState;
  onClose: () => void;
  onBuyCoins: (coinAmount: number) => void;
  onSellCoins: (coinAmount: number) => void;
  onPlaySlot: (betCoins: number) => {
    success: boolean;
    reels: [CasinoSlotSymbol, CasinoSlotSymbol, CasinoSlotSymbol];
    payout: number;
    netProfit: number;
    outcomeLabel: string;
  };
  onPlayHighLow: (
    betCoins: number,
    currentCard: number,
    guess: 'high' | 'low'
  ) => {
    success: boolean;
    nextCard: number;
    result: 'win' | 'lose' | 'push';
    payout: number;
    outcomeLabel: string;
  };
  onPlayRoulette: (
    betCoins: number,
    bet: CasinoRouletteBet
  ) => {
    success: boolean;
    pocket: number;
    color: 'green' | 'red' | 'black';
    won: boolean;
    payout: number;
    outcomeLabel: string;
  };
  onRedeemPrize: (prizeId: string) => void;
  onDeductCoinsForKaroPay?: (coinAmount: number, cashoutId: string, karopayDollars: number) => void;
  onClaimCashoutRefund?: (cashoutId: string, coinAmount: number) => void;
  cashoutEnabled?: boolean;
  isLoggedIn?: boolean;
  loggedInEmail?: string | null;
  onRequestGoogleLogin?: () => Promise<void> | void;
}

const CARD_LABEL = (n: number): string => {
  if (n === 1) return 'A';
  if (n === 11) return 'J';
  if (n === 12) return 'Q';
  if (n === 13) return 'K';
  return String(n);
};

export const CasinoModal: React.FC<CasinoModalProps> = ({
  player,
  onClose,
  onBuyCoins,
  onSellCoins,
  onPlaySlot,
  onPlayHighLow,
  onPlayRoulette,
  onRedeemPrize,
  onDeductCoinsForKaroPay,
  onClaimCashoutRefund,
  cashoutEnabled = true,
  isLoggedIn = false,
  loggedInEmail = null,
  onRequestGoogleLogin,
}) => {
  const [tab, setTab] = useState<'slot' | 'highlow' | 'roulette' | 'exchange' | 'karopay'>('slot');
  const [betCoins, setBetCoins] = useState<number>(50);

  // KaroPay Cashout state (Login-required, Manual-only, 1,000 coins = $1)
  const [karopayRecipient, setKaropayRecipient] = useState<string>('');
  const [cashoutCoins, setCashoutCoins] = useState<number>(CASINO_KAROPAY_MIN_COINS);
  const [cashoutBusy, setCashoutBusy] = useState<boolean>(false);
  const [cashoutFeedback, setCashoutFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [cashoutHistory, setCashoutHistory] = useState<CasinoCashoutRequest[]>([]);

  const isAuthenticated = Boolean(isLoggedIn || auth.currentUser);

  const loadStoredCashoutIds = useCallback((): string[] => {
    try {
      const raw = localStorage.getItem(CASHOUT_IDS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((s): s is string => typeof s === 'string' && /^cso_[a-zA-Z0-9_-]{8,32}$/.test(s)).slice(0, 25)
        : [];
    } catch {
      return [];
    }
  }, []);

  const rememberCashoutId = useCallback(
    (id: string) => {
      try {
        const prev = loadStoredCashoutIds();
        const next = [id, ...prev.filter((x) => x !== id)].slice(0, 25);
        localStorage.setItem(CASHOUT_IDS_STORAGE_KEY, JSON.stringify(next));
      } catch {}
    },
    [loadStoredCashoutIds]
  );

  const fetchCashoutHistory = useCallback(async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        setCashoutHistory([]);
        return;
      }
      const idToken = await currentUser.getIdToken();
      const ids = loadStoredCashoutIds();
      const query = ids.length > 0 ? `?cashoutIds=${encodeURIComponent(ids.join(','))}` : '';
      const res = await fetch(`/api/casino/cashout${query}`, {
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.requests)) {
        setCashoutHistory(data.requests);
      }
    } catch {}
  }, [loadStoredCashoutIds]);

  useEffect(() => {
    if (tab === 'karopay') {
      void fetchCashoutHistory();
    }
  }, [tab, isAuthenticated, fetchCashoutHistory]);

  // Slot state
  const [slotReels, setSlotReels] = useState<
    [CasinoSlotSymbol, CasinoSlotSymbol, CasinoSlotSymbol]
  >([CASINO_SLOT_SYMBOLS[0], CASINO_SLOT_SYMBOLS[2], CASINO_SLOT_SYMBOLS[4]]);
  const [slotMessage, setSlotMessage] = useState<string>(
    '3つ揃い限定！ 7️⃣×3 で 300倍 JACKPOT！（高配当・現代スロット仕様）'
  );
  const [slotSpinning, setSlotSpinning] = useState(false);

  // High & Low state
  const [hlCard, setHlCard] = useState<number>(() => Math.floor(Math.random() * 13) + 1);
  const [hlStreak, setHlStreak] = useState<number>(0);
  const [hlMessage, setHlMessage] = useState<string>(
    '次のカードが現在より HIGH(大) か LOW(小) か予想しよう！'
  );

  // Roulette state
  const [rouletteBetType, setRouletteBetType] = useState<CasinoRouletteBet>('red');
  const [rouletteCustomNum, setRouletteCustomNum] = useState<number>(7);
  const [rouletteUseNumber, setRouletteUseNumber] = useState<boolean>(false);
  const [rouletteResult, setRouletteResult] = useState<{
    pocket: number;
    color: 'green' | 'red' | 'black';
  } | null>(null);
  const [rouletteMessage, setRouletteMessage] = useState<string>(
    '赤・黒・偶数・奇数(2倍) または 0・一点狙い(35倍) にベット！'
  );

  // Session stats & win streak (Plan 10)
  const [sessionStats, setSessionStats] = useState({
    totalBet: 0,
    totalPayout: 0,
    winStreak: 0,
    bestStreak: 0,
    jackpotBanner: '' as string,
    history: [] as Array<{ game: string; net: number; label: string }>,
  });

  const recordSessionOutcome = (game: string, bet: number, payout: number, label: string, isWin: boolean) => {
    const net = payout - bet;
    setSessionStats((prev) => {
      const nextStreak = isWin ? prev.winStreak + 1 : 0;
      const isBigWin = payout >= bet * 10 && payout > 0;
      return {
        totalBet: prev.totalBet + bet,
        totalPayout: prev.totalPayout + payout,
        winStreak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        jackpotBanner: isBigWin
          ? `🎉 BIG WIN! ${game} で +${payout.toLocaleString()} コイン獲得！`
          : prev.jackpotBanner && !isWin
          ? ''
          : prev.jackpotBanner,
        history: [{ game, net, label }, ...prev.history].slice(0, 6),
      };
    });
  };

  const coins = player.casinoCoins || 0;
  const betPresets = [10, 50, 200, 1000];

  const handleSpinSlot = () => {
    if (slotSpinning) return;
    setSlotSpinning(true);
    const res = onPlaySlot(betCoins);
    setTimeout(() => {
      setSlotReels(res.reels);
      setSlotMessage(res.outcomeLabel);
      setSlotSpinning(false);
      if (res.success) {
        recordSessionOutcome('スロット', betCoins, res.payout, res.outcomeLabel, res.payout > 0);
      }
    }, 220);
  };

  const handleGuessHighLow = (guess: 'high' | 'low') => {
    const res = onPlayHighLow(betCoins, hlCard, guess);
    if (!res.success) {
      setHlMessage(res.outcomeLabel);
      return;
    }
    setHlCard(res.nextCard);
    if (res.result === 'win') {
      setHlStreak((s) => s + 1);
      recordSessionOutcome('ハイ&ロー', betCoins, res.payout, '的中', true);
    } else if (res.result === 'lose') {
      setHlStreak(0);
      recordSessionOutcome('ハイ&ロー', betCoins, 0, 'ハズレ', false);
    }
    setHlMessage(res.outcomeLabel);
  };

  const handleSpinRoulette = () => {
    const targetBet: CasinoRouletteBet = rouletteUseNumber
      ? Math.max(0, Math.min(36, Math.floor(rouletteCustomNum)))
      : rouletteBetType;
    const res = onPlayRoulette(betCoins, targetBet);
    if (res.success) {
      setRouletteResult({ pocket: res.pocket, color: res.color });
      recordSessionOutcome('ルーレット', betCoins, res.payout, `${res.pocket}`, res.won);
    }
    setRouletteMessage(res.outcomeLabel);
  };

  return (
    <div
      role="dialog"
      aria-label="エセリア・ロイヤルカジノ"
      data-testid="casino-modal"
      className="bg-slate-950/95 border border-amber-400/75 rounded-2xl p-4 sm:p-5 w-[660px] max-w-[96vw] max-h-[88dvh] flex flex-col shadow-2xl"
    >
      {/* Header */}
      <div className="flex justify-between items-start gap-2 border-b border-slate-800 pb-3 mb-3 shrink-0">
        <div>
          <h3 className="font-bold text-base sm:text-lg text-amber-300">
            エセリア・ロイヤルカジノ
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-num tabular-nums mt-1">
            <span className="text-amber-200 font-extrabold" data-testid="casino-coins-balance">
              所持コイン: {coins.toLocaleString()} 枚
            </span>
            <span className="text-slate-400">/</span>
            <span className="text-emerald-300 font-bold">
              {player.gold.toLocaleString()} G
            </span>
            <button
              type="button"
              data-testid="casino-header-buy-10"
              disabled={player.gold < 10 * CASINO_COIN_BUY_RATE}
              onClick={() => onBuyCoins(10)}
              className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-45 border border-amber-400/60 text-amber-200 text-[10px] font-bold cursor-pointer"
            >
              +10枚購入 ({(10 * CASINO_COIN_BUY_RATE).toLocaleString()} G)
            </button>
            <button
              type="button"
              data-testid="casino-header-buy-100"
              disabled={player.gold < 100 * CASINO_COIN_BUY_RATE}
              onClick={() => onBuyCoins(100)}
              className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-45 border border-amber-400/60 text-amber-200 text-[10px] font-bold cursor-pointer"
            >
              +100枚購入 ({(100 * CASINO_COIN_BUY_RATE).toLocaleString()} G)
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[36px] text-slate-400 hover:text-white px-2.5 py-1 text-xs cursor-pointer shrink-0"
        >
          閉じる [Esc]
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-5 gap-1.5 mb-3 shrink-0">
        {(
          [
            { id: 'slot', label: 'スロット' },
            { id: 'highlow', label: 'ハイ&ロー' },
            { id: 'roulette', label: 'ルーレット' },
            { id: 'exchange', label: '交換/景品' },
            { id: 'karopay', label: 'KaroPay換金' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            data-testid={`casino-tab-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`min-h-[40px] py-1.5 px-1.5 rounded-xl border text-[11px] sm:text-xs font-bold cursor-pointer transition whitespace-nowrap ${
              tab === t.id
                ? 'bg-amber-500 text-slate-950 border-amber-300 shadow'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Session Stats, Win Streak & Jackpot Banner (Plan 10) */}
      {(sessionStats.totalBet > 0 || sessionStats.jackpotBanner) && (
        <div
          data-testid="casino-session-stats"
          className="mb-2.5 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 text-[11px] font-mono-num tabular-nums shrink-0 space-y-1.5"
        >
          {sessionStats.jackpotBanner && (
            <div className="bg-amber-500/20 border border-amber-400/70 rounded-lg px-2.5 py-1 text-amber-200 font-extrabold text-center">
              {sessionStats.jackpotBanner}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <span>
                収支:{' '}
                <strong
                  className={
                    sessionStats.totalPayout - sessionStats.totalBet >= 0
                      ? 'text-emerald-300'
                      : 'text-rose-400'
                  }
                >
                  {sessionStats.totalPayout - sessionStats.totalBet >= 0 ? '+' : ''}
                  {(sessionStats.totalPayout - sessionStats.totalBet).toLocaleString()}枚
                </strong>
              </span>
              <span className="text-slate-600">·</span>
              <span>
                連勝: <strong className="text-amber-300">{sessionStats.winStreak}</strong> (最高{' '}
                {sessionStats.bestStreak})
              </span>
            </div>
            {sessionStats.history.length > 0 && (
              <div className="flex items-center gap-1.5 text-[10px]">
                <span className="text-slate-400">直近:</span>
                {sessionStats.history.slice(0, 4).map((h, idx) => (
                  <span
                    key={idx}
                    className={h.net > 0 ? 'text-emerald-300 font-bold' : 'text-slate-400'}
                  >
                    {h.net > 0 ? `+${h.net}` : h.net}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Shared Bet Selector for Games */}
      {tab !== 'exchange' && tab !== 'karopay' && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 mb-3 shrink-0">
          <span className="text-xs font-bold text-slate-300">ベット枚数:</span>
          <div className="flex items-center gap-1.5 font-mono-num tabular-nums">
            {betPresets.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setBetCoins(amt)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer transition ${
                  betCoins === amt
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border-slate-700'
                }`}
              >
                {amt}枚
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="overflow-y-auto flex-1 pr-1 space-y-3">
        {tab === 'slot' && (
          <div className="space-y-3">
            <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-4 flex flex-col items-center gap-3">
              <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
                {slotReels.map((sym, idx) => (
                  <div
                    key={idx}
                    data-testid={`casino-slot-reel-${idx}`}
                    className={`h-24 rounded-xl border-2 bg-slate-950 flex flex-col items-center justify-center shadow-inner transition-transform ${
                      slotSpinning
                        ? 'scale-95 border-amber-300 animate-pulse'
                        : 'border-amber-500/50'
                    }`}
                  >
                    <span className="text-3xl sm:text-4xl">{sym.icon}</span>
                    <span className="text-[10px] text-slate-400 font-bold mt-1">{sym.label}</span>
                  </div>
                ))}
              </div>

              <div
                data-testid="casino-slot-result"
                className="w-full text-center text-xs sm:text-sm font-bold text-amber-200 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2"
              >
                {slotMessage}
              </div>

              <button
                type="button"
                data-testid="casino-slot-spin-btn"
                disabled={slotSpinning || coins < betCoins}
                onClick={handleSpinSlot}
                className="w-full max-w-sm min-h-[46px] py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-sm cursor-pointer shadow-lg transition"
              >
                {coins < betCoins
                  ? `コイン不足 (要 ${betCoins} 枚)`
                  : slotSpinning
                  ? '回転中...'
                  : `🎰 スロットを回す (-${betCoins} 枚)`}
              </button>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
              <div className="flex flex-wrap justify-between items-center gap-1 text-xs font-bold text-slate-300 mb-2">
                <span>配当表 (3つ揃い限定・現代スロット確率)</span>
                <span className="text-[10px] text-emerald-300 font-mono-num">
                  コイン売却増額: {CASINO_COIN_SELL_RATE}G/枚
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs font-mono-num tabular-nums">
                {getCasinoSlotTripleOdds().map(({ symbol: s, probabilityPercent }) => (
                  <div
                    key={s.id}
                    className="flex flex-col bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5"
                  >
                    <div className="flex justify-between items-center">
                      <span>
                        {s.icon} {s.label}×3
                      </span>
                      <span className="text-amber-300 font-extrabold">{s.tripleMult}倍</span>
                    </div>
                    <div className="text-[10px] text-slate-400 text-right mt-0.5">
                      確率 {probabilityPercent}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-amber-200/90 mt-2">
                ※ 3つ全て同じ出目が揃った場合のみ配当成立（2つ揃い・ペアはハズレ）／その代わり高倍率＆換金ゴールド増額！
              </div>
            </div>
          </div>
        )}

        {tab === 'highlow' && (
          <div className="bg-slate-900 border border-sky-500/40 rounded-2xl p-4 flex flex-col items-center gap-3">
            <div className="flex items-center justify-between w-full text-xs text-slate-300">
              <span>連勝記録: <strong className="text-amber-300 font-mono-num">{hlStreak}連勝</strong></span>
              <span>的中報酬: <strong className="text-emerald-300 font-mono-num">2.0倍</strong> (同値は返却)</span>
            </div>

            <div
              data-testid="casino-highlow-card"
              className="w-28 h-40 rounded-2xl border-2 border-amber-300/80 bg-slate-950 flex flex-col items-center justify-center shadow-2xl"
            >
              <span className="text-[11px] text-slate-400 font-bold">現在のカード</span>
              <span className="text-5xl font-display font-extrabold text-amber-300 my-1">
                {CARD_LABEL(hlCard)}
              </span>
              <span className="text-[11px] text-slate-400 font-mono-num">数値: {hlCard} / 13</span>
            </div>

            <div
              data-testid="casino-highlow-result"
              className="w-full text-center text-xs sm:text-sm font-bold text-sky-200 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2"
            >
              {hlMessage}
            </div>

            <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
              <button
                type="button"
                data-testid="casino-highlow-high-btn"
                disabled={coins < betCoins}
                onClick={() => handleGuessHighLow('high')}
                className="min-h-[48px] py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-extrabold text-sm cursor-pointer shadow-lg transition"
              >
                ▲ HIGH (大きい)
              </button>
              <button
                type="button"
                data-testid="casino-highlow-low-btn"
                disabled={coins < betCoins}
                onClick={() => handleGuessHighLow('low')}
                className="min-h-[48px] py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-extrabold text-sm cursor-pointer shadow-lg transition"
              >
                ▼ LOW (小さい)
              </button>
            </div>
          </div>
        )}

        {tab === 'roulette' && (
          <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col items-center gap-2">
              <div
                data-testid="casino-roulette-pocket"
                className={`w-24 h-24 rounded-full border-4 flex flex-col items-center justify-center shadow-xl font-mono-num ${
                  !rouletteResult
                    ? 'border-slate-600 bg-slate-950 text-slate-300'
                    : rouletteResult.color === 'green'
                    ? 'border-emerald-300 bg-emerald-900 text-emerald-100'
                    : rouletteResult.color === 'red'
                    ? 'border-rose-400 bg-rose-900 text-rose-100'
                    : 'border-slate-400 bg-slate-950 text-white'
                }`}
              >
                <span className="text-3xl font-extrabold">
                  {rouletteResult ? rouletteResult.pocket : '--'}
                </span>
                <span className="text-[10px] font-bold">
                  {rouletteResult
                    ? rouletteResult.color === 'green'
                      ? 'GREEN (0)'
                      : rouletteResult.color === 'red'
                      ? 'RED'
                      : 'BLACK'
                    : 'READY'}
                </span>
              </div>

              <div
                data-testid="casino-roulette-result"
                className="w-full text-center text-xs sm:text-sm font-bold text-emerald-200 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2"
              >
                {rouletteMessage}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300">ベット対象を選択:</div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {(
                  [
                    { id: 'red', label: '🔴 赤 (2x)', cls: 'border-rose-500/70 text-rose-200' },
                    { id: 'black', label: '⚫ 黒 (2x)', cls: 'border-slate-500 text-slate-100' },
                    { id: 'even', label: '偶数 (2x)', cls: 'border-sky-500/70 text-sky-200' },
                    { id: 'odd', label: '奇数 (2x)', cls: 'border-indigo-500/70 text-indigo-200' },
                    { id: 'zero', label: '🟢 0 (35x)', cls: 'border-emerald-400/80 text-emerald-200' },
                  ] as const
                ).map((opt) => {
                  const active = !rouletteUseNumber && rouletteBetType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setRouletteUseNumber(false);
                        setRouletteBetType(opt.id);
                      }}
                      className={`min-h-[40px] py-1.5 px-2 rounded-lg border text-xs font-bold cursor-pointer transition ${
                        active
                          ? 'bg-amber-500 text-slate-950 border-amber-200'
                          : `bg-slate-950 hover:bg-slate-800 ${opt.cls}`
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRouletteUseNumber(true)}
                  className={`min-h-[38px] px-3 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                    rouletteUseNumber
                      ? 'bg-amber-500 text-slate-950 border-amber-200'
                      : 'bg-slate-950 text-slate-300 border-slate-700'
                  }`}
                >
                  🎯 一点狙い (35x)
                </button>
                <label className="flex items-center gap-1.5 text-xs text-slate-300">
                  番号(0–36):
                  <input
                    type="number"
                    min={0}
                    max={36}
                    value={rouletteCustomNum}
                    onChange={(e) => {
                      setRouletteUseNumber(true);
                      setRouletteCustomNum(
                        Math.max(0, Math.min(36, Number(e.target.value) || 0))
                      );
                    }}
                    className="w-16 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono-num text-white"
                  />
                </label>
              </div>
            </div>

            <button
              type="button"
              data-testid="casino-roulette-spin-btn"
              disabled={coins < betCoins}
              onClick={handleSpinRoulette}
              className="w-full min-h-[46px] py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-sm cursor-pointer shadow-lg transition"
            >
              {coins < betCoins
                ? `コイン不足 (要 ${betCoins} 枚)`
                : `🎡 ルーレットを回す (-${betCoins} 枚)`}
            </button>
          </div>
        )}

        {tab === 'exchange' && (
          <div className="space-y-3">
            {/* Coin Buy / Cash-Out */}
            <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-3.5 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                <span className="font-bold text-amber-300">🪙 コイン購入・ゴールド売却（換金）</span>
                <span className="text-slate-400 font-mono-num">
                  購入 {CASINO_COIN_BUY_RATE}G/枚 · 売却 {CASINO_COIN_SELL_RATE}G/枚
                </span>
              </div>

              {/* Real-time Coin & Gold Balance Banner */}
              <div
                data-testid="casino-exchange-balance"
                className="grid grid-cols-2 gap-2 bg-slate-950 border border-slate-800 rounded-xl p-2.5 font-mono-num tabular-nums"
              >
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400">現在の所持コイン</span>
                  <span className="text-sm sm:text-base font-extrabold text-amber-300">
                    🪙 {coins.toLocaleString()} 枚
                  </span>
                  <span className="text-[10px] text-emerald-300/90">
                    全額売却時: +{(coins * CASINO_COIN_SELL_RATE).toLocaleString()} G
                  </span>
                </div>
                <div className="flex flex-col border-l border-slate-800 pl-2.5">
                  <span className="text-[10px] text-slate-400">所持ゴールド</span>
                  <span className="text-sm sm:text-base font-extrabold text-emerald-300">
                    💰 {player.gold.toLocaleString()} G
                  </span>
                  <span className="text-[10px] text-amber-200/80">
                    購入可能: 最大 {Math.floor(player.gold / CASINO_COIN_BUY_RATE).toLocaleString()} 枚
                  </span>
                </div>
              </div>

              {/* Buy Shortcuts (1 / 10 / 100) */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-amber-200/90">
                  コイン購入ショートカット（1,000 G → 1 カジノコイン）
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 10, 100].map((amt) => (
                    <button
                      key={`buy_${amt}`}
                      type="button"
                      data-testid={`casino-buy-${amt}`}
                      disabled={player.gold < amt * CASINO_COIN_BUY_RATE}
                      onClick={() => onBuyCoins(amt)}
                      className="min-h-[44px] py-1.5 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-45 border border-amber-400/60 text-amber-200 text-xs font-bold cursor-pointer transition"
                    >
                      +{amt.toLocaleString()}枚購入
                      <div className="text-[10px] font-mono-num text-amber-300">
                        -{(amt * CASINO_COIN_BUY_RATE).toLocaleString()} G
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sell Shortcuts (10 / 100 / All) */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-emerald-200/90">コイン売却・ゴールド換金</div>
                <div className="grid grid-cols-3 gap-2">
                  {[10, 100].map((amt) => (
                    <button
                      key={`sell_${amt}`}
                      type="button"
                      data-testid={`casino-sell-${amt}`}
                      disabled={coins < amt}
                      onClick={() => onSellCoins(amt)}
                      className="min-h-[44px] py-1.5 px-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 disabled:opacity-45 border border-emerald-400/60 text-emerald-200 text-xs font-bold cursor-pointer transition"
                    >
                      {amt.toLocaleString()}枚売却
                      <div className="text-[10px] font-mono-num text-emerald-300">
                        +{(amt * CASINO_COIN_SELL_RATE).toLocaleString()} G
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    data-testid="casino-sell-all"
                    disabled={coins <= 0}
                    onClick={() => coins > 0 && onSellCoins(coins)}
                    className="min-h-[44px] py-1.5 px-2 rounded-lg bg-emerald-600/30 hover:bg-emerald-500/45 disabled:opacity-45 border border-emerald-300/75 text-emerald-100 text-xs font-extrabold cursor-pointer transition"
                  >
                    全額売却 ({coins.toLocaleString()}枚)
                    <div className="text-[10px] font-mono-num text-emerald-200">
                      +{(coins * CASINO_COIN_SELL_RATE).toLocaleString()} G
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* VIP Prize Shop */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300">🏆 カジノ限定VIP景品交換</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CASINO_PRIZES.map((prize) => {
                  const canAfford = coins >= prize.coinCost;
                  const rarityInfo = prize.rarity ? getEquipmentRarityInfo(prize.rarity) : null;
                  const frameCls = prize.rarity
                    ? getEquipmentRarityFrameClass(prize.rarity)
                    : 'border-slate-800 bg-slate-900';
                  return (
                    <div
                      key={prize.id}
                      className={`rounded-xl border p-3 flex flex-col justify-between gap-2 ${frameCls}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-extrabold text-white">{prize.name}</span>
                          {rarityInfo && (
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold shrink-0 ${rarityInfo.badgeClass}`}
                            >
                              {rarityInfo.label}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1">{prize.desc}</p>
                      </div>
                      <button
                        type="button"
                        data-testid={`casino-redeem-${prize.id}`}
                        disabled={!canAfford}
                        onClick={() => onRedeemPrize(prize.id)}
                        className="min-h-[38px] w-full py-1.5 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-extrabold cursor-pointer transition font-mono-num"
                      >
                        {canAfford
                          ? `交換する (${prize.coinCost.toLocaleString()} 枚)`
                          : `必要 ${prize.coinCost.toLocaleString()} 枚`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'karopay' && (() => {
          const playerSpentCoins = player.casinoTotalSpentCoins || 0;
          const playerWonCoins = player.casinoTotalWonCoins || 0;
          const previewDollars = Math.max(
            1,
            Math.floor(cashoutCoins / CASINO_KAROPAY_COINS_PER_DOLLAR)
          );
          const maxPreviewDollars =
            coins >= CASINO_KAROPAY_MIN_COINS
              ? Math.floor(coins / CASINO_KAROPAY_COINS_PER_DOLLAR)
              : 0;
          const refundedSet = new Set(player.refundedCashoutIds || []);

          const handleSubmitKaroPayCashout = async (e: React.FormEvent) => {
            e.preventDefault();
            setCashoutFeedback(null);
            const currentUser = auth.currentUser;
            if (!isAuthenticated || !currentUser) {
              setCashoutFeedback({
                type: 'error',
                text: 'KaroPayへの送金申請にはGoogleログインが必要です。先にログインしてください。',
              });
              return;
            }
            if (!cashoutEnabled) {
              setCashoutFeedback({
                type: 'error',
                text: '現在、運営設定によりKaroPay換金受付は一時停止中です。',
              });
              return;
            }
            if (coins < cashoutCoins) {
              setCashoutFeedback({
                type: 'error',
                text: `カジノコインが不足しています（所持 ${coins.toLocaleString()} 枚 / 必要 ${cashoutCoins.toLocaleString()} 枚）。`,
              });
              return;
            }
            setCashoutBusy(true);
            try {
              const idToken = await currentUser.getIdToken();
              const res = await fetch('/api/casino/cashout', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                  coinAmount: cashoutCoins,
                  karopayRecipient,
                  playerName: player.name || '冒険者',
                  playerSpentCoins,
                  playerWonCoins,
                }),
              });
              const data = await res.json().catch(() => null);
              if (!res.ok || !data?.ok || !data?.request) {
                setCashoutFeedback({
                  type: 'error',
                  text: data?.error || 'KaroPay換金申請に失敗しました。',
                });
                return;
              }
              const reqRec = data.request as CasinoCashoutRequest;
              rememberCashoutId(reqRec.cashoutId);
              onDeductCoinsForKaroPay?.(reqRec.coinAmount, reqRec.cashoutId, reqRec.karopayDollars);
              setCashoutHistory((prev) => [reqRec, ...prev.filter((x) => x.cashoutId !== reqRec.cashoutId)]);
              setCashoutFeedback({
                type: 'success',
                text: `${reqRec.coinAmount.toLocaleString()} コイン → KaroPay $${reqRec.karopayDollars.toLocaleString()}（受取先: ${reqRec.karopayRecipient}）の換金申請を受け付けました。運営の手動確認・手動送金が完了するまでお待ちください。`,
              });
            } catch {
              setCashoutFeedback({
                type: 'error',
                text: '通信エラーが発生しました。時間をおいて再試行してください。',
              });
            } finally {
              setCashoutBusy(false);
            }
          };

          return (
            <div className="space-y-3">
              <div className="bg-slate-900 border border-emerald-500/45 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-emerald-300">
                      カジノコイン → KaroPay送金申請（手動審査）
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5 tabular-nums">
                      固定レート: {CASINO_KAROPAY_COINS_PER_DOLLAR.toLocaleString()} コイン = $1 KaroPay ・ 最低{' '}
                      {CASINO_KAROPAY_MIN_COINS.toLocaleString()} 枚〜上限{' '}
                      {CASINO_KAROPAY_MAX_COINS.toLocaleString()} 枚
                    </p>
                  </div>
                  <div className="text-right text-xs font-mono-num tabular-nums">
                    <div className="text-slate-400">所持コイン</div>
                    <div className="font-extrabold text-amber-300">
                      {coins.toLocaleString()} 枚 (換算 ${maxPreviewDollars.toLocaleString()})
                    </div>
                  </div>
                </div>

                {/* Manual-only & Account Auth Status Banner */}
                <div className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-[11px] text-slate-300 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      送金方式: <strong className="text-amber-300">手動審査・手動送金のみ（自動換金なし）</strong>
                    </span>
                    <span className={isAuthenticated ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                      {isAuthenticated
                        ? `ログイン確認済${loggedInEmail ? ` (${loggedInEmail})` : ''}`
                        : '未ログイン（申請不可）'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    不正防止と送金履歴管理のため、Googleアカウントにログインした状態でのみ申請できます。申請後は運営が確認のうえ手動で送金します。
                  </p>
                </div>

                {/* Strict Login Gate */}
                {!isAuthenticated && (
                  <div
                    data-testid="casino-karopay-login-gate"
                    className="rounded-xl border border-rose-500/50 bg-rose-950/35 p-3.5 space-y-2.5"
                  >
                    <div className="text-xs font-extrabold text-rose-200">
                      🔒 ログインが必要です
                    </div>
                    <p className="text-[11px] text-rose-100/90 leading-relaxed">
                      カジノコインからKaroPayへの送金申請は、ログイン済みのアカウントのみ利用できます。下のボタンからGoogleログインを完了してください。
                    </p>
                    {onRequestGoogleLogin && (
                      <button
                        type="button"
                        data-testid="casino-karopay-google-login-btn"
                        onClick={() => void onRequestGoogleLogin()}
                        className="min-h-[40px] px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-xs cursor-pointer transition shadow-sm"
                      >
                        Googleでログインして申請を有効にする
                      </button>
                    )}
                  </div>
                )}

                {!cashoutEnabled && (
                  <div className="rounded-lg border border-amber-500/50 bg-amber-950/50 px-3 py-2 text-xs text-amber-200 font-bold">
                    現在、KaroPay換金受付は運営により一時停止されています。
                  </div>
                )}

                <form onSubmit={handleSubmitKaroPayCashout} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-200 mb-1">
                      KaroPay 受取アカウント名 / ID（半角英数字・_ . - @）
                    </label>
                    <input
                      type="text"
                      value={karopayRecipient}
                      disabled={!isAuthenticated}
                      onChange={(e) => setKaropayRecipient(e.target.value)}
                      placeholder="例: YourKaroEarthName"
                      maxLength={48}
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-700 bg-slate-950 disabled:opacity-50 text-sm text-white"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold text-slate-200">
                        換金するカジノコイン枚数（{CASINO_KAROPAY_COINS_PER_DOLLAR.toLocaleString()}枚単位）
                      </label>
                      <span className="font-extrabold text-emerald-300 tabular-nums">
                        送金申請額: ${previewDollars.toLocaleString()} (KaroPay)
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[1000, 5000, 10000, 50000].map((preset) => {
                        const presetUsd = Math.max(
                          1,
                          Math.floor(preset / CASINO_KAROPAY_COINS_PER_DOLLAR)
                        );
                        return (
                          <button
                            key={preset}
                            type="button"
                            disabled={!isAuthenticated}
                            onClick={() => setCashoutCoins(preset)}
                            className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-bold tabular-nums disabled:opacity-50 ${
                              cashoutCoins === preset
                                ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                                : 'bg-slate-950 text-slate-300 border-slate-700 hover:bg-slate-800'
                            }`}
                          >
                            {preset.toLocaleString()}枚 (${presetUsd.toLocaleString()})
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="number"
                      min={CASINO_KAROPAY_MIN_COINS}
                      max={CASINO_KAROPAY_MAX_COINS}
                      step={CASINO_KAROPAY_COINS_PER_DOLLAR}
                      disabled={!isAuthenticated}
                      value={cashoutCoins}
                      onChange={(e) =>
                        setCashoutCoins(
                          Math.max(
                            CASINO_KAROPAY_MIN_COINS,
                            Math.min(CASINO_KAROPAY_MAX_COINS, Number(e.target.value) || CASINO_KAROPAY_MIN_COINS)
                          )
                        )
                      }
                      className="w-full min-h-[42px] px-3 rounded-lg border border-slate-700 bg-slate-950 disabled:opacity-50 text-sm font-mono-num text-white"
                    />
                  </div>

                  {cashoutFeedback && (
                    <div
                      className={`rounded-lg border px-3 py-2 text-xs font-bold ${
                        cashoutFeedback.type === 'success'
                          ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                          : 'border-rose-500/50 bg-rose-950/50 text-rose-200'
                      }`}
                    >
                      {cashoutFeedback.text}
                    </div>
                  )}

                  <button
                    type="submit"
                    data-testid="casino-karopay-submit-btn"
                    disabled={!isAuthenticated || cashoutBusy || !cashoutEnabled || coins < cashoutCoins}
                    className="min-h-[46px] w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-sm cursor-pointer disabled:cursor-not-allowed"
                  >
                    {!isAuthenticated
                      ? 'ログインするとKaroPay送金申請ができます'
                      : cashoutBusy
                      ? '申請送信中...'
                      : coins < cashoutCoins
                      ? `コイン不足 (要 ${cashoutCoins.toLocaleString()} 枚)`
                      : `${cashoutCoins.toLocaleString()}枚を KaroPay $${previewDollars.toLocaleString()} に手動換金申請する`}
                  </button>
                </form>
              </div>

              {/* Cashout History */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">あなたのKaroPay換金履歴</span>
                  <button
                    type="button"
                    disabled={!isAuthenticated}
                    onClick={() => void fetchCashoutHistory()}
                    className="min-h-[32px] px-2.5 rounded-lg border border-slate-700 bg-slate-950 disabled:opacity-45 text-slate-300 font-bold"
                  >
                    更新
                  </button>
                </div>
                {cashoutHistory.length === 0 ? (
                  <div className="text-center text-xs text-slate-400 py-3">
                    まだ換金申請履歴はありません。
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {cashoutHistory.map((item) => {
                      const alreadyRefunded = refundedSet.has(item.cashoutId);
                      return (
                        <div
                          key={item.cashoutId}
                          className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-extrabold text-emerald-300 tabular-nums">
                              ${item.karopayDollars.toLocaleString()}
                            </span>
                            <span className="text-slate-400 ml-1.5">
                              ({item.coinAmount.toLocaleString()}枚 → {item.karopayRecipient})
                            </span>
                            {item.transferId && (
                              <span className="text-sky-300 ml-2 font-mono text-[11px]">
                                ID: {item.transferId}
                              </span>
                            )}
                            {item.adminNote && (
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                メモ: {item.adminNote}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                item.status === 'paid'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : item.status === 'rejected'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {item.status === 'paid'
                                ? '送金完了'
                                : item.status === 'rejected'
                                ? alreadyRefunded
                                  ? '返還済'
                                  : '却下'
                                : '審査・送金待ち'}
                            </span>
                            {item.status === 'rejected' && !alreadyRefunded && onClaimCashoutRefund && (
                              <button
                                type="button"
                                onClick={() => onClaimCashoutRefund(item.cashoutId, item.coinAmount)}
                                className="min-h-[32px] px-2.5 rounded-lg bg-amber-500 text-slate-950 font-extrabold text-[11px]"
                              >
                                コイン返還受取
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
