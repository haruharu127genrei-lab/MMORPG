import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';
import { CloudSaveSlotSummary } from '../components/GameModals';

interface ApkInfoResponse {
  available: boolean;
  source: 'local' | 'external' | 'none';
  downloadUrl: string | null;
  fileName: string;
  fileSizeBytes: number | null;
  version: string;
  packageId: string;
  displayMode: string;
  orientation: string;
}

interface PWAInstallButtonProps {
  compact?: boolean;
  cloudSlots?: CloudSaveSlotSummary[];
  onImportOfflineSave?: (saveData: Record<string, unknown>) => void;
}

interface IOSInstallGuideModalProps {
  open: boolean;
  onClose: () => void;
  isInAppBrowser?: boolean;
  inAppBrowserName?: string | null;
}

const IOS_BANNER_DISMISSED_KEY = 'aetheria_ios_pwa_banner_dismissed_v1';

function formatFileSize(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
}

/** Inline iOS Share Icon (square with upward arrow: □↑) */
const IOSShareIconSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 3v12" />
    <path d="M8 7l4-4 4 4" />
    <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
  </svg>
);

/** Inline Safari Compass Icon */
const CompassIconSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  </svg>
);

/** Dedicated modal explaining how to add Aetheria Online to the iPhone/iPad Home Screen */
export const IOSInstallGuideModal: React.FC<IOSInstallGuideModalProps> = ({
  open,
  onClose,
  isInAppBrowser: forcedInAppBrowser,
  inAppBrowserName: forcedBrowserName,
}) => {
  const { isIOSInAppBrowser, inAppBrowserName } = usePWAInstall();
  const [copiedNotice, setCopiedNotice] = useState(false);

  const effectiveInApp =
    typeof forcedInAppBrowser === 'boolean' ? forcedInAppBrowser : isIOSInAppBrowser;
  const effectiveBrowserName = forcedBrowserName ?? inAppBrowserName;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyUrl = async () => {
    if (!currentUrl) return;
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 3000);
    } catch {
      // Fallback ignored gracefully
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="iPhoneでアプリとして遊ぶ手順"
      data-testid="ios-install-guide-modal"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/88 p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-sky-400/60 bg-slate-900 p-4 sm:p-6 shadow-2xl text-slate-100 max-h-[90dvh] overflow-y-auto space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/apple-touch-icon.png"
              alt="Aetheria アプリアイコン"
              className="w-11 h-11 rounded-xl border border-amber-400/60 shadow shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-amber-300 leading-snug">
                iPhone / iPad でアプリとして遊ぶ
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                ホーム画面に追加するだけで全画面アプリ化できます
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="手順モーダルを閉じる"
            className="min-h-[40px] min-w-[40px] px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* In-App Browser Step (Discord / LINE / X / Non-Safari) */}
        {effectiveInApp && (
          <div
            data-testid="ios-guide-inapp-section"
            className="rounded-xl border border-amber-400/60 bg-amber-950/35 p-3.5 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
              <CompassIconSvg className="w-4 h-4 shrink-0" />
              <span>
                現在 {effectiveBrowserName || 'アプリ内ブラウザ'} で開いています
              </span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              右下の<strong>コンパスアイコン</strong>やメニュー（…）から
              <strong>「Safariで開く」</strong>を選び、Safariからホーム画面に追加してください。
            </p>
            <button
              type="button"
              data-testid="ios-guide-copy-url-btn"
              onClick={() => void handleCopyUrl()}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer transition"
            >
              {copiedNotice
                ? 'URLをコピーしました！Safariのアドレスバーに貼り付けて開いてください'
                : 'このページのURLをコピーしてSafariで開く'}
            </button>
          </div>
        )}

        {/* Safari Steps */}
        <div
          data-testid="ios-guide-safari-section"
          className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-3"
        >
          <div className="text-xs font-extrabold text-sky-300">
            {effectiveInApp ? 'Safariで開いたあとの手順' : 'Safariでホーム画面に追加する手順'}
          </div>

          <ol className="space-y-2.5 text-xs text-slate-200 leading-relaxed">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-sky-500/20 border border-sky-400/60 text-sky-200 font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <span>
                Safari の画面下部（iPadは上部）にある
                <span className="inline-flex items-center gap-1 mx-1 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-300 font-bold align-middle">
                  <IOSShareIconSvg className="w-3.5 h-3.5" />
                  <span>共有ボタン（□に↑）</span>
                </span>
                をタップします。
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-sky-500/20 border border-sky-400/60 text-sky-200 font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <span>
                表示されたメニューを下にスクロールし、
                <strong className="text-amber-300">「ホーム画面に追加」</strong>
                をタップします。
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-sky-500/20 border border-sky-400/60 text-sky-200 font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <span>
                右上の<strong>「追加」</strong>を押すとホーム画面にアイコンが作成されます。次回からそのアイコンをタップすると、アドレスバーなしの<strong>全画面アプリ</strong>として快適に遊べます。
              </span>
            </li>
          </ol>
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed">
          ※iOSの仕様上、App Store以外からの直接ファイル（IPA）導入はできませんが、Safariの「ホーム画面に追加」を使うことで通常のアプリと変わらない見た目・操作感でそのまま遊べます。
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-extrabold text-slate-100 cursor-pointer transition"
        >
          閉じる
        </button>
      </div>
    </div>
  );
};

/**
 * Automatically displayed bottom banner for iPhone/iPad users NOT in standalone mode.
 * Distinguishes Safari vs Discord/LINE/X in-app browsers, and stays hidden for the session once dismissed.
 */
export const IOSHomeScreenGuideBanner: React.FC = () => {
  const { isIOS, isInstalled, isIOSInAppBrowser, inAppBrowserName } = usePWAInstall();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(IOS_BANNER_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Show ONLY on iPhone/iPad when NOT running in standalone mode
  if (!isIOS || isInstalled) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(IOS_BANNER_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage failures in restricted WebViews
    }
  };

  const handleCopyUrl = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <>
      {!dismissed && (
        <div
          role="region"
          aria-label="iPhoneホーム画面追加のご案内"
          data-testid="ios-pwa-auto-banner"
          className="fixed bottom-0 inset-x-0 z-40 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pointer-events-none"
        >
          <div className="mx-auto max-w-xl rounded-2xl border border-sky-400/70 bg-slate-950/95 backdrop-blur-md p-3 sm:p-3.5 shadow-2xl pointer-events-auto">
            <div className="flex items-start gap-2.5">
              <img
                src="/apple-touch-icon.png"
                alt="Aetheria"
                className="w-10 h-10 rounded-xl border border-amber-400/60 shrink-0 mt-0.5"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-amber-300 truncate">
                    {isIOSInAppBrowser
                      ? `Safariで開いてアプリ化（${inAppBrowserName || 'アプリ内ブラウザ'}を検出）`
                      : 'ホーム画面に追加して全画面アプリで遊ぶ'}
                  </div>
                  <button
                    type="button"
                    data-testid="ios-pwa-banner-close"
                    onClick={handleDismiss}
                    aria-label="案内バナーを閉じる"
                    className="min-h-[32px] min-w-[32px] px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer shrink-0"
                  >
                    閉じる
                  </button>
                </div>

                {isIOSInAppBrowser ? (
                  <p
                    data-testid="ios-pwa-banner-inapp-text"
                    className="text-[11px] sm:text-xs text-slate-200 leading-relaxed"
                  >
                    右下のコンパスアイコン等から<strong>「Safariで開く」</strong>を選び、ホーム画面に追加してください。
                  </p>
                ) : (
                  <p
                    data-testid="ios-pwa-banner-safari-text"
                    className="text-[11px] sm:text-xs text-slate-200 leading-relaxed"
                  >
                    共有ボタン（
                    <span className="inline-flex items-center align-middle mx-0.5 text-sky-300 font-bold">
                      <IOSShareIconSvg className="w-3.5 h-3.5 mr-0.5" />
                      □に↑
                    </span>
                    ）をタップ →<strong>「ホーム画面に追加」</strong>を選ぶとアプリとして全画面で遊べます。
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="ios-pwa-banner-open-guide"
                    onClick={() => setGuideModalOpen(true)}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-extrabold cursor-pointer transition"
                  >
                    詳しい手順を見る
                  </button>
                  {isIOSInAppBrowser && (
                    <button
                      type="button"
                      onClick={() => void handleCopyUrl()}
                      className="min-h-[34px] px-3 py-1 rounded-lg border border-amber-400/60 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[11px] font-bold cursor-pointer transition"
                    >
                      {copiedUrl ? 'URLをコピーしました' : 'URLをコピー'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <IOSInstallGuideModal
        open={guideModalOpen}
        onClose={() => setGuideModalOpen(false)}
        isInAppBrowser={isIOSInAppBrowser}
        inAppBrowserName={inAppBrowserName}
      />
    </>
  );
};

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  cloudSlots = [],
  onImportOfflineSave,
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isIOSInAppBrowser,
    inAppBrowserName,
    isAndroid,
    isFullscreen,
    install,
    enterLandscapeFullscreen,
  } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [showIOSGuideModal, setShowIOSGuideModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'install' | 'ios' | 'apk' | 'qr' | 'migration'>('install');
  const [qrMode, setQrMode] = useState<'app' | 'apk'>('app');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [apkInfo, setApkInfo] = useState<ApkInfoResponse | null>(null);
  const [apkLoading, setApkLoading] = useState(false);
  const [apkError, setApkError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const resolvedApkDownloadUrl =
    apkInfo?.available && apkInfo.downloadUrl
      ? apkInfo.downloadUrl.startsWith('http')
        ? apkInfo.downloadUrl
        : `${currentOrigin}${apkInfo.downloadUrl}`
      : null;

  useEffect(() => {
    if (!showModal) return;
    let cancelled = false;
    setApkLoading(true);
    setApkError(null);

    fetch('/api/apk-info', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: ApkInfoResponse) => {
        if (!cancelled) {
          setApkInfo(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApkError('APK配信情報の確認に失敗しました（オフライン中またはサーバー未応答）');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setApkLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [showModal]);

  useEffect(() => {
    if (!showModal || activeTab !== 'qr') return;
    const targetUrl =
      qrMode === 'apk' && resolvedApkDownloadUrl ? resolvedApkDownloadUrl : currentUrl;
    if (!targetUrl) return;
    QRCode.toDataURL(targetUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [showModal, activeTab, qrMode, currentUrl, resolvedApkDownloadUrl]);

  const showTemporaryNotice = (message: string) => {
    setFeedbackNotice(message);
    window.setTimeout(() => {
      setFeedbackNotice((prev) => (prev === message ? null : prev));
    }, 3500);
  };

  const handleCopyAppUrl = async () => {
    if (!currentOrigin) return;
    try {
      await navigator.clipboard.writeText(currentOrigin);
      showTemporaryNotice('公開URLをクリップボードにコピーしました');
    } catch {
      showTemporaryNotice(`コピーに失敗しました。手動でコピーしてください: ${currentOrigin}`);
    }
  };

  const handleDownloadTwaManifest = () => {
    try {
      const parsedOrigin = new URL(currentOrigin || 'https://example.com');
      const manifestObj = {
        packageId: apkInfo?.packageId || 'app.aetheriaonline.mmorpg',
        host: parsedOrigin.host,
        name: 'Aetheria Online - 3D MMORPG',
        launcherName: 'Aetheria',
        display: 'standalone',
        orientation: 'landscape',
        themeColor: '#0c142e',
        themeColorDark: '#0a1024',
        navigationColor: '#0a1024',
        backgroundColor: '#0a1024',
        startUrl: '/',
        iconUrl: `${parsedOrigin.origin}/pwa-512x512.png`,
        maskableIconUrl: `${parsedOrigin.origin}/pwa-maskable-512x512.png`,
        webManifestUrl: `${parsedOrigin.origin}/manifest.json`,
        fullScopeUrl: `${parsedOrigin.origin}/`,
        fallbackType: 'customtabs',
        minSdkVersion: 24,
        appVersionName: apkInfo?.version || '1.0.0',
        appVersionCode: 1,
      };
      const blob = new Blob([JSON.stringify(manifestObj, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'twa-manifest.json';
      a.click();
      URL.revokeObjectURL(url);
      showTemporaryNotice('現在のURLを反映した twa-manifest.json をダウンロードしました');
    } catch {
      showTemporaryNotice('TWA設定ファイルの生成に失敗しました');
    }
  };

  const handleExportOfflineSave = () => {
    try {
      const exportPayload = {
        version: 2,
        exportedAt: new Date().toISOString(),
        cloudSlots,
        localStorageSnapshot: {
          autosave: localStorage.getItem('aetheria_autosave_v2'),
          saveSlotsV2: localStorage.getItem('aetheria_local_save_slots_v2'),
          saveSlots: localStorage.getItem('aetheria_local_save_slots_v1'),
          journal: localStorage.getItem('aetheria_adventure_journal_v1'),
          graphics: localStorage.getItem('aetheria_graphics_quality_v1'),
        },
      };
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aetheria_offline_save_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setImportStatus('オフラインセーブファイルを正常にエクスポートしました。');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '不明なエラー';
      setImportStatus(`エクスポート失敗: ${msg}`);
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        const json = JSON.parse(text);
        if (json.cloudSlots && Array.isArray(json.cloudSlots)) {
          if (onImportOfflineSave) {
            onImportOfflineSave(json);
          }
          setImportStatus('オフラインセーブデータをオンラインデータへ正常にインポートしました。');
        } else {
          setImportStatus('エラー: 有効なエセリア・オンラインのセーブデータではありません。');
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : '破損したJSON';
        setImportStatus(`インポート解析エラー: ${msg}`);
      }
    };
    reader.readAsText(file);
  };

  const baseButtonClass = compact
    ? 'min-h-[40px] px-3 py-1.5 rounded-lg border border-sky-400/70 bg-sky-950/90 hover:bg-sky-900 text-sky-100 text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5'
    : 'min-h-[44px] px-4 sm:px-5 py-3 rounded-lg border border-sky-400/70 bg-slate-900/95 hover:bg-slate-800 text-sky-100 text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 shadow-lg';

  return (
    <>
      <button
        type="button"
        data-testid="pwa-qr-modal-open"
        onClick={(e) => {
          e.currentTarget.blur();
          if (isIOS && !isInstalled) {
            setActiveTab('ios');
          }
          setShowModal(true);
        }}
        className={baseButtonClass}
        title="スマホへのアプリ導入（iPhoneホーム画面追加 / Android WebAPK・APK / QRコード / セーブ移行）"
      >
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3"
          />
        </svg>
        <span>{compact ? 'アプリ化・導入' : 'スマホアプリ導入 (iPhone / Android)'}</span>
      </button>

      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="スマホアプリ導入・ホーム画面追加ガイド"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pointer-events-auto"
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-sky-500/50 bg-slate-900 p-4 sm:p-6 shadow-2xl text-slate-100 max-h-[92dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-amber-300 truncate">
                  スマホアプリ導入（iPhone / Android）
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 truncate">
                  iPhoneホーム画面追加（全画面PWA） · Android WebAPK / APK対応
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                閉じる ✕
              </button>
            </div>

            {/* Segmented Navigation Tabs */}
            <div
              role="tablist"
              aria-label="スマホ導入メニュー"
              className="grid grid-cols-3 sm:grid-cols-5 gap-1 mb-4 bg-slate-950 p-1 rounded-xl border border-slate-800"
            >
              {(
                [
                  { id: 'install', label: '即時導入' },
                  { id: 'ios', label: 'iPhone / iPad' },
                  { id: 'apk', label: 'Android APK' },
                  { id: 'qr', label: 'QRコード' },
                  { id: 'migration', label: 'セーブ移行' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  data-testid={`pwa-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-sky-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {feedbackNotice && (
              <div
                role="status"
                className="mb-4 rounded-xl border border-emerald-500/50 bg-emerald-950/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-200"
              >
                {feedbackNotice}
              </div>
            )}

            {/* Tab 1: Instant PWA / WebAPK Install */}
            {activeTab === 'install' && (
              <div className="space-y-4 text-sm text-slate-200 leading-relaxed">
                <p className="text-xs sm:text-sm text-slate-200">
                  ホーム画面へ追加（PWA）するだけで、ストア経由のダウンロード不要でアドレスバーなしの<strong>全画面アプリ</strong>として快適に遊べます。
                </p>

                {isInstalled ? (
                  <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/40 p-3.5 text-xs text-emerald-200">
                    アプリとしてインストール済みです。このまま全画面で快適にプレイできます。
                  </div>
                ) : isInstallable ? (
                  <button
                    type="button"
                    data-testid="pwa-direct-install-btn"
                    onClick={() => void install()}
                    className="w-full min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 py-3 px-4 text-sm font-extrabold transition cursor-pointer shadow-lg whitespace-nowrap"
                  >
                    今すぐスマホへインストール（WebAPK）
                  </button>
                ) : isIOS ? (
                  <div className="rounded-xl border border-sky-500/50 bg-sky-950/35 p-3.5 space-y-3 text-xs text-slate-200">
                    <div className="font-extrabold text-amber-300">
                      iPhone / iPad でアプリとして遊ぶ方法
                    </div>
                    <p>
                      {isIOSInAppBrowser
                        ? `現在 ${inAppBrowserName || 'アプリ内ブラウザ'} で開いています。右下のコンパスアイコン等から「Safariで開く」を選び、ホーム画面に追加してください。`
                        : 'Safari の共有ボタン（□に↑）をタップ →「ホーム画面に追加」を選ぶとアプリとして全画面で遊べます。'}
                    </p>
                    <button
                      type="button"
                      data-testid="open-ios-guide-from-install-tab"
                      onClick={() => {
                        setShowModal(false);
                        setShowIOSGuideModal(true);
                      }}
                      className="w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 text-xs sm:text-sm font-extrabold transition cursor-pointer shadow-lg"
                    >
                      iPhoneでアプリとして遊ぶ手順を開く
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-2 text-xs text-slate-300">
                    <div className="font-bold text-sky-300">
                      {isAndroid ? 'Android Chrome での導入手順' : 'スマホブラウザでの導入手順'}
                    </div>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Android Chrome：右上メニュー（︙）→「アプリをインストール」または「ホーム画面に追加」</li>
                      <li>iPhone Safari：下部の共有ボタン（□に↑）→「ホーム画面に追加」</li>
                      <li>ホーム画面の「Aetheria」アイコンから全画面で起動できます。</li>
                    </ol>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
                  <div className="text-xs text-slate-400">
                    画面モード · {isFullscreen || isInstalled ? '全画面/アプリ表示' : '通常表示'} · 横画面推奨
                  </div>
                  <button
                    type="button"
                    data-testid="pwa-landscape-fullscreen-btn"
                    onClick={async () => {
                      const res = await enterLandscapeFullscreen();
                      if (res.fullscreen) {
                        showTemporaryNotice('横画面フルスクリーン表示に切り替えました');
                      } else {
                        showTemporaryNotice('端末を横向きに回転すると最適なレイアウトで表示されます');
                      }
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-100 transition cursor-pointer whitespace-nowrap"
                  >
                    横画面フルスクリーンにする
                  </button>
                </div>
              </div>
            )}

            {/* Tab 2: iPhone / iPad PWA Guide (Replaces broken direct IPA download flow) */}
            {activeTab === 'ios' && (
              <div className="space-y-4 text-sm text-slate-200 leading-relaxed">
                <div className="rounded-xl border border-sky-500/50 bg-sky-950/35 p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src="/apple-touch-icon.png"
                      alt="Aetheria iOSアイコン"
                      className="w-11 h-11 rounded-xl border border-amber-400/60 shrink-0"
                    />
                    <div>
                      <div className="text-sm font-extrabold text-amber-300">
                        iPhone / iPad は Safari からそのままアプリ化できます
                      </div>
                      <p className="text-xs text-slate-300 mt-0.5">
                        IPAファイルのダウンロードは不要・3タップで全画面起動に対応
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed">
                    {isIOSInAppBrowser
                      ? `現在 ${inAppBrowserName || 'アプリ内ブラウザ'} で開いています。右下のコンパスアイコン等から「Safariで開く」を選び、ホーム画面に追加してください。`
                      : 'Safari で開いて共有ボタン（□に↑）→「ホーム画面に追加」を選ぶだけで、通常のアプリと変わらない見た目・操作感で遊べます。'}
                  </p>

                  <button
                    type="button"
                    data-testid="open-ios-guide-modal-btn"
                    onClick={() => {
                      setShowModal(false);
                      setShowIOSGuideModal(true);
                    }}
                    className="w-full min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-3 text-sm font-extrabold transition shadow-lg cursor-pointer"
                  >
                    iPhoneでアプリとして遊ぶ手順を開く
                  </button>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-2 text-xs text-slate-300">
                  <div className="font-bold text-sky-300">
                    Discord・LINE・X などから開いている場合
                  </div>
                  <p>
                    アプリ内ブラウザでは「ホーム画面に追加」が表示されません。右下のコンパスアイコン等から「Safariで開く」を選ぶか、下のボタンでURLをコピーしてSafariで開いてください。
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleCopyAppUrl()}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
                  >
                    公開URLをコピー（Safariで開く用）
                  </button>
                </div>
              </div>
            )}

            {/* Tab 3: Android APK Download & Build Kit */}
            {activeTab === 'apk' && (
              <div className="space-y-4 text-xs sm:text-sm text-slate-200 leading-relaxed">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 font-mono tabular-nums">
                  <span>Package: {apkInfo?.packageId || 'app.aetheriaonline.mmorpg'}</span>
                  <span aria-hidden="true">·</span>
                  <span>v{apkInfo?.version || '1.0.0'}</span>
                  <span aria-hidden="true">·</span>
                  <span>Standalone Landscape</span>
                </div>

                {apkLoading ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-400">
                    配布用 Android APK の状態を確認中...
                  </div>
                ) : apkError ? (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs text-amber-200">
                    {apkError}
                  </div>
                ) : resolvedApkDownloadUrl ? (
                  <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/30 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-emerald-300">
                        配布用 Android APK ダウンロード可能
                      </span>
                      {apkInfo?.fileSizeBytes ? (
                        <span className="text-xs font-mono tabular-nums text-slate-300">
                          {formatFileSize(apkInfo.fileSizeBytes)}
                        </span>
                      ) : null}
                    </div>
                    <a
                      href={resolvedApkDownloadUrl}
                      download={apkInfo?.fileName || 'aetheria-online.apk'}
                      data-testid="direct-apk-download-link"
                      className="flex w-full min-h-[48px] items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-3 text-sm font-extrabold transition shadow-lg whitespace-nowrap"
                    >
                      Android APK（.apk）を直接ダウンロード
                    </a>
                    <p className="text-[11px] text-slate-300">
                      ダウンロード後、Android端末でファイルを開き「提供元不明アプリのインストール」を許可して導入してください。
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-2 text-xs text-slate-300">
                    <div className="font-bold text-amber-300">
                      実ファイル .apk の生成・配布キット設定済み
                    </div>
                    <p>
                      現在このサーバーには署名済み `.apk` が未配置のため、下の2通りの方法でAndroid実機用 `.apk` を作成できます。生成した `.apk` を配置するか環境変数 <code className="font-mono text-sky-300">ANDROID_APK_URL</code> を設定すると、この画面に直接ダウンロードボタンが自動表示されます。
                    </p>
                  </div>
                )}

                <div className="border-t border-slate-800 pt-3.5 space-y-3">
                  <div className="text-xs font-bold text-sky-300">
                    方法1: PWABuilder / Bubblewrap（TWA）で即座にAPK化
                  </div>
                  <p className="text-xs text-slate-300">
                    Web App Manifest と Digital Asset Links 設定が組み込み済みです。公開URLを PWABuilder へ入力するか、下の設定ファイルを使って `.apk` を生成できます。
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-testid="copy-pwabuilder-url-btn"
                      onClick={() => void handleCopyAppUrl()}
                      className="min-h-[42px] px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
                    >
                      公開URLをコピー
                    </button>
                    <button
                      type="button"
                      data-testid="download-twa-manifest-btn"
                      onClick={handleDownloadTwaManifest}
                      className="min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold transition cursor-pointer whitespace-nowrap"
                    >
                      TWA設定（twa-manifest.json）をDL
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-3.5 space-y-1.5 text-xs text-slate-300">
                  <div className="font-bold text-sky-300">
                    方法2: Capacitor ＋ GitHub Actions で自動APKビルド
                  </div>
                  <p>
                    リポジトリ内に横画面ロック設定済みの Capacitor 構成と <span className="font-mono text-slate-100">Build Android APK</span> ワークフローを追加済みです。
                  </p>
                </div>
              </div>
            )}

            {/* Tab 4: QR Code */}
            {activeTab === 'qr' && (
              <div className="flex flex-col items-center space-y-4 text-center">
                {resolvedApkDownloadUrl && (
                  <div className="inline-flex flex-wrap items-center justify-center gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setQrMode('app')}
                      className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                        qrMode === 'app'
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      iPhone / Android 起動用
                    </button>
                    <button
                      type="button"
                      onClick={() => setQrMode('apk')}
                      className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                        qrMode === 'apk'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Android APK用
                    </button>
                  </div>
                )}
                <p className="text-xs text-slate-300">
                  {qrMode === 'apk' && resolvedApkDownloadUrl
                    ? 'Androidスマホのカメラで読み取ると、配布用APKを直接ダウンロードできます。'
                    : 'iPhoneやAndroidのカメラで読み取ってSafari / Chromeで開き、ホーム画面に追加すると全画面アプリとして遊べます。'}
                </p>
                <div className="bg-white p-3 rounded-2xl shadow-xl border-4 border-amber-400/80">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="スマホ導入用QRコード"
                      className="w-52 h-52 block"
                    />
                  ) : (
                    <div className="w-52 h-52 flex items-center justify-center text-slate-900 font-bold text-xs">
                      QRコード生成中...
                    </div>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 font-mono break-all max-w-sm">
                  {qrMode === 'apk' && resolvedApkDownloadUrl ? resolvedApkDownloadUrl : currentUrl}
                </div>
              </div>
            )}

            {/* Tab 5: Offline to Online Save Migration */}
            {activeTab === 'migration' && (
              <div className="space-y-4 text-sm text-slate-200 leading-relaxed">
                <p className="text-xs sm:text-sm text-emerald-300 font-semibold">
                  オフラインで遊んだセーブデータをファイルとして書き出し、オンラインのクラウドセーブへ引き継ぐことができます。
                </p>

                <div className="space-y-2 border-t border-slate-800 pt-3">
                  <div className="text-xs font-bold text-amber-300">1. オフラインデータの書き出し</div>
                  <p className="text-xs text-slate-300">
                    現在のローカルセーブ（スロット・装備・進行度・図鑑）をJSONファイルとして保存します。
                  </p>
                  <button
                    type="button"
                    onClick={handleExportOfflineSave}
                    className="min-h-[42px] px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
                  >
                    オフラインセーブをダウンロード
                  </button>
                </div>

                <div className="space-y-2 border-t border-slate-800 pt-3">
                  <div className="text-xs font-bold text-sky-300">2. オンラインデータへの取り込み</div>
                  <p className="text-xs text-slate-300">
                    書き出したJSONファイルを選択して取り込みます（Googleログイン状態が必要です）。
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[42px] px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
                  >
                    セーブファイルを選択してインポート
                  </button>
                </div>

                {importStatus && (
                  <div className="p-3 rounded-lg bg-indigo-950 border border-indigo-500/60 text-indigo-200 text-xs font-bold">
                    {importStatus}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 py-2.5 text-xs font-bold text-slate-200 transition cursor-pointer"
            >
              閉じる
            </button>
          </div>
        </div>
      )}

      <IOSInstallGuideModal
        open={showIOSGuideModal}
        onClose={() => setShowIOSGuideModal(false)}
        isInAppBrowser={isIOSInAppBrowser}
        inAppBrowserName={inAppBrowserName}
      />
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="pwa-offline-indicator"
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] z-40 rounded-lg border border-amber-400/70 bg-slate-950/95 px-3 py-1.5 text-xs font-bold text-amber-200 shadow-xl pointer-events-none"
    >
      オフラインモード · ローカルキャッシュで稼働中
    </div>
  );
};
