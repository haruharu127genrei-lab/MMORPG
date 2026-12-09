export const RAPID_INPUT_WINDOW_MS = 5000;
export const RAPID_INPUT_MAX_PER_WINDOW = 200;

export const REPORT_DEBOUNCE_MS = 15000;

export const ANTICHEAT_REPORT_ID_PATTERN = /^acr_[a-zA-Z0-9_-]{6,64}$/;

export type AntiCheatViolationType = 'auto_clicker_tool' | 'rate_limit_exceeded';

export type AntiCheatSignalCode =
  | 'window_200_exceeded'
  | 'untrusted_synthetic_events'
  | 'robotic_constant_interval'
  | 'inhuman_sustained_cps'
  | 'sub_5ms_burst'
  | 'server_ws_rate_exceeded';

export type AntiCheatReportStatus = 'open' | 'reviewed' | 'actioned' | 'dismissed';

export interface AntiCheatMetricsSnapshot {
  windowCount5s: number;
  peakCps: number;
  meanIntervalMs: number;
  stdDevMs: number;
  maxBinRatio: number;
  untrustedCount: number;
  sub5msCount: number;
}

export interface AntiCheatClientReportPayload {
  violationType: AntiCheatViolationType;
  signals: AntiCheatSignalCode[];
  actionType: string;
  playerName: string;
  metrics: AntiCheatMetricsSnapshot;
}

export interface ServerAntiCheatReport {
  id: string;
  violationType: AntiCheatViolationType;
  signals: AntiCheatSignalCode[];
  source: 'client' | 'server_ws';
  actionType: string;
  playerName: string;
  playerUid: string | null;
  clientIp: string;
  metrics: AntiCheatMetricsSnapshot;
  status: AntiCheatReportStatus;
  operatorNote: string;
  createdAt: string;
  updatedAt: string;
}

export const OPERATOR_SHARED_ANTICHEAT_POLICY: ReadonlyArray<{
  id: string;
  title: string;
  detail: string;
}> = [
  {
    id: 'policy_auto_clicker',
    title: '連打ツール系の検知・自動報告',
    detail:
      '外部連打ツール・マクロ・合成イベント（非信頼入力）・機械的な等間隔連打・物理限界超えの高速連打パターンを確認した場合、プレイヤーへは通知せず運営コンソールへ自動報告します。',
  },
  {
    id: 'policy_manual_5s_200',
    title: '手動連打の5秒間200回上限・超過時の自動報告',
    detail:
      '手動による連続入力は直近5秒間で最大200回までに自動制限します。5秒間で200回を上回る入力が発生した場合、超過分を制限したうえで運営コンソールへ自動報告します。',
  },
];

export const ANTICHEAT_SIGNAL_LABELS: Record<AntiCheatSignalCode, string> = {
  window_200_exceeded: '5秒間200回上限超過',
  untrusted_synthetic_events: '非信頼/合成イベント検知（スクリプト連打）',
  robotic_constant_interval: '機械的な等間隔入力（連打ツール疑い）',
  inhuman_sustained_cps: '物理限界超えの持続高速連打',
  sub_5ms_burst: '5ms未満のソフトウェア連続バースト',
  server_ws_rate_exceeded: 'サーバー側WSアクションレート超過',
};

const VALID_SIGNAL_SET: ReadonlySet<string> = new Set<string>(
  Object.keys(ANTICHEAT_SIGNAL_LABELS)
);

interface InputSample {
  ts: number;
  isTrusted: boolean;
  intervalMs: number;
}

export interface RapidInputCheckResult {
  allowed: boolean;
  windowCount5s: number;
  report: Omit<AntiCheatClientReportPayload, 'playerName'> | null;
}

export class RapidInputGuard {
  private samples: InputSample[] = [];
  private lastTs: number | null = null;
  private lastReportSentAt: Record<AntiCheatViolationType, number> = {
    auto_clicker_tool: 0,
    rate_limit_exceeded: 0,
  };

  reset(): void {
    this.samples = [];
    this.lastTs = null;
    this.lastReportSentAt = {
      auto_clicker_tool: 0,
      rate_limit_exceeded: 0,
    };
  }

  recordInput(
    actionType: string,
    isTrusted: boolean = true,
    nowMs: number = Date.now()
  ): RapidInputCheckResult {
    const cutoff = nowMs - RAPID_INPUT_WINDOW_MS;
    if (this.samples.length > 0) {
      let dropIdx = 0;
      while (dropIdx < this.samples.length && this.samples[dropIdx].ts < cutoff) {
        dropIdx += 1;
      }
      if (dropIdx > 0) {
        this.samples = this.samples.slice(dropIdx);
      }
    }

    const intervalMs =
      this.lastTs !== null ? Math.max(0, nowMs - this.lastTs) : 9999;
    this.lastTs = nowMs;

    // Record sample before evaluating cap so exact attempted count in 5s is captured
    this.samples.push({
      ts: nowMs,
      isTrusted,
      intervalMs,
    });
    if (this.samples.length > 600) {
      this.samples = this.samples.slice(-600);
    }

    const windowCount5s = this.samples.length;
    const exceededCap = windowCount5s > RAPID_INPUT_MAX_PER_WINDOW;

    const metrics = this.computeMetrics(nowMs);
    const toolSignals = this.detectAutoClickerSignals(metrics);

    let report: Omit<AntiCheatClientReportPayload, 'playerName'> | null = null;

    if (toolSignals.length > 0) {
      if (nowMs - this.lastReportSentAt.auto_clicker_tool >= REPORT_DEBOUNCE_MS) {
        this.lastReportSentAt.auto_clicker_tool = nowMs;
        const signals: AntiCheatSignalCode[] = exceededCap
          ? [...toolSignals, 'window_200_exceeded']
          : toolSignals;
        report = {
          violationType: 'auto_clicker_tool',
          signals,
          actionType: actionType.slice(0, 32) || 'input',
          metrics,
        };
      }
    } else if (exceededCap) {
      if (nowMs - this.lastReportSentAt.rate_limit_exceeded >= REPORT_DEBOUNCE_MS) {
        this.lastReportSentAt.rate_limit_exceeded = nowMs;
        report = {
          violationType: 'rate_limit_exceeded',
          signals: ['window_200_exceeded'],
          actionType: actionType.slice(0, 32) || 'input',
          metrics,
        };
      }
    }

    return {
      allowed: !exceededCap,
      windowCount5s,
      report,
    };
  }

  private computeMetrics(nowMs: number): AntiCheatMetricsSnapshot {
    const windowCount5s = this.samples.length;
    const oneSecCutoff = nowMs - 1000;
    let peakCps = 0;
    let untrustedCount = 0;
    let sub5msCount = 0;
    const rapidIntervals: number[] = [];

    for (let i = 0; i < this.samples.length; i += 1) {
      const s = this.samples[i];
      if (s.ts >= oneSecCutoff) peakCps += 1;
      if (!s.isTrusted) untrustedCount += 1;
      if (i > 0 && s.intervalMs <= 4) sub5msCount += 1;
      if (i > 0 && s.intervalMs >= 0 && s.intervalMs <= 160) {
        rapidIntervals.push(s.intervalMs);
      }
    }

    let meanIntervalMs = 0;
    let stdDevMs = 0;
    let maxBinRatio = 0;

    if (rapidIntervals.length > 0) {
      const sum = rapidIntervals.reduce((acc, v) => acc + v, 0);
      meanIntervalMs = sum / rapidIntervals.length;
      const variance =
        rapidIntervals.reduce((acc, v) => acc + (v - meanIntervalMs) ** 2, 0) /
        rapidIntervals.length;
      stdDevMs = Math.sqrt(variance);

      // Bucket intervals into 3ms bins to measure robotic identical-interval concentration
      const bins = new Map<number, number>();
      let bestBin = 0;
      for (const v of rapidIntervals) {
        const b = Math.round(v / 3);
        const next = (bins.get(b) || 0) + 1;
        bins.set(b, next);
        if (next > bestBin) bestBin = next;
      }
      maxBinRatio = bestBin / rapidIntervals.length;
    }

    return {
      windowCount5s,
      peakCps,
      meanIntervalMs: Number(meanIntervalMs.toFixed(2)),
      stdDevMs: Number(stdDevMs.toFixed(2)),
      maxBinRatio: Number(maxBinRatio.toFixed(3)),
      untrustedCount,
      sub5msCount,
    };
  }

  private detectAutoClickerSignals(metrics: AntiCheatMetricsSnapshot): AntiCheatSignalCode[] {
    const signals: AntiCheatSignalCode[] = [];

    // 1. Programmatic / synthetic DOM events (e.g., JS bookmarklet / script dispatchEvent)
    if (metrics.untrustedCount >= 5) {
      signals.push('untrusted_synthetic_events');
    }

    // 2. Sub-5ms software burst injection
    if (metrics.sub5msCount >= 12) {
      signals.push('sub_5ms_burst');
    }

    // 3. Sustained inhuman CPS (>28.5 clicks/sec sustained for 25+ rapid clicks)
    const rapidCount = this.samples.filter((s, idx) => idx > 0 && s.intervalMs <= 160).length;
    if (rapidCount >= 25 && metrics.meanIntervalMs > 0 && metrics.meanIntervalMs <= 35) {
      signals.push('inhuman_sustained_cps');
    }

    // 4. Robotic constant-interval cadence (fixed-ms auto-clicker / macro tool)
    if (
      rapidCount >= 30 &&
      metrics.meanIntervalMs > 0 &&
      metrics.meanIntervalMs <= 140 &&
      (metrics.stdDevMs <= 2.5 || metrics.maxBinRatio >= 0.88)
    ) {
      signals.push('robotic_constant_interval');
    }

    return signals;
  }
}

export function validateAntiCheatReportPayload(raw: unknown): {
  valid: boolean;
  sanitized?: AntiCheatClientReportPayload;
} {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false };
  }
  const obj = raw as Record<string, unknown>;
  const violationType =
    obj.violationType === 'auto_clicker_tool' || obj.violationType === 'rate_limit_exceeded'
      ? obj.violationType
      : null;
  if (!violationType) return { valid: false };

  const rawSignals = Array.isArray(obj.signals) ? obj.signals : [];
  const signals = Array.from(
    new Set(
      rawSignals
        .map((s) => String(s || ''))
        .filter((s): s is AntiCheatSignalCode => VALID_SIGNAL_SET.has(s))
    )
  ).slice(0, 6);
  if (signals.length === 0) return { valid: false };

  const actionType =
    String(obj.actionType || 'input')
      .replace(/[<>"'`\u0000-\u001f\u007f]/g, '')
      .trim()
      .slice(0, 32) || 'input';

  const playerName =
    String(obj.playerName || '冒険者')
      .replace(/[<>"'`\u0000-\u001f\u007f]/g, '')
      .trim()
      .slice(0, 24) || '冒険者';

  const m =
    obj.metrics && typeof obj.metrics === 'object'
      ? (obj.metrics as Record<string, unknown>)
      : {};

  const clampInt = (v: unknown, max: number) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(max, Math.floor(n)));
  };
  const clampFloat = (v: unknown, max: number) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Number(Math.max(0, Math.min(max, n)).toFixed(3));
  };

  return {
    valid: true,
    sanitized: {
      violationType,
      signals,
      actionType,
      playerName,
      metrics: {
        windowCount5s: clampInt(m.windowCount5s, 100000),
        peakCps: clampInt(m.peakCps, 10000),
        meanIntervalMs: clampFloat(m.meanIntervalMs, 10000),
        stdDevMs: clampFloat(m.stdDevMs, 10000),
        maxBinRatio: clampFloat(m.maxBinRatio, 1),
        untrustedCount: clampInt(m.untrustedCount, 100000),
        sub5msCount: clampInt(m.sub5msCount, 100000),
      },
    },
  };
}
