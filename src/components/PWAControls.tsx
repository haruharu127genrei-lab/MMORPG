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

interface IpaInfoResponse {
  available: boolean;
  source: 'local' | 'external' | 'none';
  downloadUrl: string | null;
  fileName: string;
  fileSizeBytes: number | null;
  version: string;
  bundleId: string;
  displayMode: string;
  orientation: string;
}

interface PWAInstallButtonProps {
  compact?: boolean;
  cloudSlots?: CloudSaveSlotSummary[];
  onImportOfflineSave?: (saveData: Record<string, unknown>) => void;
}

function formatFileSize(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  cloudSlots = [],
  onImportOfflineSave,
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isAndroid,
    isFullscreen,
    install,
    enterLandscapeFullscreen,
  } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'install' | 'apk' | 'ipa' | 'qr' | 'migration'>('install');
  const [qrMode, setQrMode] = useState<'app' | 'apk' | 'ipa'>('app');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [apkInfo, setApkInfo] = useState<ApkInfoResponse | null>(null);
  const [apkLoading, setApkLoading] = useState(false);
  const [apkError, setApkError] = useState<string | null>(null);
  const [ipaInfo, setIpaInfo] = useState<IpaInfoResponse | null>(null);
  const [ipaLoading, setIpaLoading] = useState(false);
  const [ipaError, setIpaError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const resolvedApkDownloadUrl =
    apkInfo?.available && apkInfo.downloadUrl
      ? apkInfo.downloadUrl.startsWith('http')
        ? apkInfo.downloadUrl
        : `${currentOrigin}${apkInfo.downloadUrl}`
      : null;

  const resolvedIpaDownloadUrl =
    ipaInfo?.available && ipaInfo.downloadUrl
      ? ipaInfo.downloadUrl.startsWith('http')
        ? ipaInfo.downloadUrl
        : `${currentOrigin}${ipaInfo.downloadUrl}`
      : null;

  useEffect(() => {
    if (!showModal) return;
    let cancelled = false;
    setApkLoading(true);
    setApkError(null);
    setIpaLoading(true);
    setIpaError(null);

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

    fetch('/api/ipa-info', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: IpaInfoResponse) => {
        if (!cancelled) {
          setIpaInfo(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIpaError('IPA配信情報の確認に失敗しました（オフライン中またはサーバー未応答）');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIpaLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [showModal]);

  useEffect(() => {
    if (!showModal || activeTab !== 'qr') return;
    const targetUrl =
      qrMode === 'apk' && resolvedApkDownloadUrl
        ? resolvedApkDownloadUrl
        : qrMode === 'ipa' && resolvedIpaDownloadUrl
        ? resolvedIpaDownloadUrl
        : currentUrl;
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
  }, [showModal, activeTab, qrMode, currentUrl, resolvedApkDownloadUrl, resolvedIpaDownloadUrl]);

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
      showTemporaryNotice('公開URLをクリップボードにコピーしました（PWABuilder にそのまま貼り付け可能）');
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
        display: 'fullscreen',
        orientation: 'landscape',
        themeColor: '#0c142e',
        themeColorDark: '#0a1024',
        navigationColor: '#0a1024',
        backgroundColor: '#0a1024',
        startUrl: '/?source=twa',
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

  const handleDownloadCapacitorConfig = () => {
    try {
      const capObj = {
        appId: ipaInfo?.bundleId || 'app.aetheriaonline.mmorpg',
        appName: 'Aetheria Online',
        webDir: 'dist',
        backgroundColor: '#0a1024',
        server: {
          url: currentOrigin || undefined,
          iosScheme: 'aetheria',
        },
        ios: {
          contentInset: 'never',
          allowsLinkPreview: false,
          scrollEnabled: false,
          backgroundColor: '#0a1024',
        },
      };
      const blob = new Blob([JSON.stringify(capObj, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'capacitor.config.json';
      a.click();
      URL.revokeObjectURL(url);
      showTemporaryNotice('iOS IPAビルド用の capacitor.config.json をダウンロードしました');
    } catch {
      showTemporaryNotice('iOS設定ファイルの生成に失敗しました');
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
          setShowModal(true);
        }}
        className={baseButtonClass}
        title="スマホへのアプリ導入（PWA/WebAPK）・Android APK / iOS IPAダウンロード・QRコード・セーブ移行"
      >
        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3"
          />
        </svg>
        <span>{compact ? 'アプリ・APK/IPA' : 'スマホアプリ・APK / IPA導入'}</span>
      </button>

      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="スマホアプリ導入・Android APK / iOS IPAダウンロード"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-4 pointer-events-auto"
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-sky-500/50 bg-slate-900 p-4 sm:p-6 shadow-2xl text-slate-100 max-h-[92dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-amber-300 truncate">
                  スマホアプリ導入・Android APK / iOS IPA
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 truncate">
                  横画面優先フルスクリーン · Android APK · iOS IPA アーカイブ対応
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
                  { id: 'apk', label: 'Android APK' },
                  { id: 'ipa', label: 'iOS IPA' },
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
                  Android Chrome からインストールすると自動的に <strong>WebAPK</strong> としてホーム画面へ追加され、次回からアドレスバーなしの<strong>横画面フルスクリーン</strong>で直接起動できます。
                </p>

                {isInstalled ? (
                  <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/40 p-3.5 text-xs text-emerald-200">
                    アプリとしてインストール済みです。このまま横画面フルスクリーンで快適にプレイできます。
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
                ) : (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-2 text-xs text-slate-300">
                    <div className="font-bold text-sky-300">
                      {isIOS
                        ? 'iPhone / iPad（Safari）での導入手順'
                        : isAndroid
                          ? 'Android Chrome での導入手順'
                          : 'スマホブラウザでの導入手順'}
                    </div>
                    {isIOS ? (
                      <ol className="list-decimal list-inside space-y-1">
                        <li>Safari 下部の「共有」ボタンをタップします。</li>
                        <li>メニューから「ホーム画面に追加」を選択して追加します。</li>
                        <li>ホーム画面の「Aetheria」アイコンから横画面で起動してください。</li>
                      </ol>
                    ) : (
                      <ol className="list-decimal list-inside space-y-1">
                        <li>Chrome 右上のメニュー（︙）を開きます。</li>
                        <li>「アプリをインストール」または「ホーム画面に追加」をタップします。</li>
                        <li>Android上で自動的にアプリ化され、全画面で起動できます。</li>
                      </ol>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
                  <div className="text-xs text-slate-400">
                    画面モード · {isFullscreen ? 'フルスクリーン有効' : '通常表示'} · 横画面優先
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

            {/* Tab 2: Android APK Download & Build Kit */}
            {activeTab === 'apk' && (
              <div className="space-y-4 text-xs sm:text-sm text-slate-200 leading-relaxed">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 font-mono tabular-nums">
                  <span>Package: {apkInfo?.packageId || 'app.aetheriaonline.mmorpg'}</span>
                  <span aria-hidden="true">·</span>
                  <span>v{apkInfo?.version || '1.0.0'}</span>
                  <span aria-hidden="true">·</span>
                  <span>Fullscreen Landscape</span>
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
                    横画面フルスクリーン対応の Web App Manifest と Digital Asset Links 設定が組み込み済みです。公開URLを PWABuilder へ入力するか、下の設定ファイルを使って `.apk` を生成できます。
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
                    リポジトリ内に横画面ロック設定済みの Capacitor 構成と <span className="font-mono text-slate-100">Build Android APK</span> ワークフローを追加済みです。GitHub の Actions タブから手動実行またはタグ作成するだけで、手元に Android Studio がなくても <span className="font-mono text-slate-100">aetheria-online.apk</span> が自動生成されます。
                  </p>
                </div>
              </div>
            )}

            {/* Tab 2.5: iOS IPA (iOS Application Archive) */}
            {activeTab === 'ipa' && (
              <div className="space-y-4 text-sm text-slate-200 leading-relaxed">
                {ipaLoading ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-xs text-slate-300">
                    iOS IPA 配信ステータスを確認中...
                  </div>
                ) : ipaError ? (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs text-rose-200">
                    {ipaError}
                  </div>
                ) : resolvedIpaDownloadUrl ? (
                  <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/30 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-emerald-300">iOS IPA アーカイブ配信中</span>
                      <span className="font-mono text-slate-300 tabular-nums">
                        v{ipaInfo?.version || '1.0.0'}
                        {ipaInfo?.fileSizeBytes ? ` · ${formatFileSize(ipaInfo.fileSizeBytes)}` : ''}
                      </span>
                    </div>
                    <a
                      href={resolvedIpaDownloadUrl}
                      download={ipaInfo?.fileName || 'aetheria-online.ipa'}
                      data-testid="direct-ipa-download-link"
                      className="flex w-full min-h-[48px] items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-3 text-sm font-extrabold transition shadow-lg whitespace-nowrap"
                    >
                      iOS IPA（.ipa）を直接ダウンロード
                    </a>
                    <p className="text-[11px] text-slate-300">
                      ダウンロードした <span className="font-mono text-slate-100">.ipa</span> は、AltStore / SideStore / Sideloadly または Apple Configurator 経由で iPhone / iPad へインストールできます。
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-2 text-xs text-slate-300">
                    <div className="font-bold text-amber-300">
                      iOS Application Archive（.ipa）自動ビルド構成済み
                    </div>
                    <p>
                      Bundle ID <code className="font-mono text-sky-300">{ipaInfo?.bundleId || 'app.aetheriaonline.mmorpg'}</code>・横画面フルスクリーン設定済みの Capacitor iOS 構成・<code className="font-mono text-sky-300">ios/ExportOptions.plist</code>・macOS GitHub Actions ワークフロー（<code className="font-mono text-slate-100">Build iOS IPA</code>）を実装済みです。
                    </p>
                    <p>
                      ビルド済みの <code className="font-mono text-slate-100">aetheria-online.ipa</code> を配置するか環境変数 <code className="font-mono text-sky-300">IOS_IPA_URL</code> を設定すると、この画面から直接ダウンロードできるようになります。
                    </p>
                  </div>
                )}

                <div className="border-t border-slate-800 pt-3.5 space-y-2.5 text-xs text-slate-300">
                  <div className="font-bold text-sky-300">
                    方法1: GitHub Actions（macOS ランナー）でワンクリック IPA 生成
                  </div>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>GitHub の Actions タブから <strong>Build iOS IPA</strong> を実行します。</li>
                    <li>Apple 証明書シークレットがある場合は署名済み IPA、未設定でも AltStore / Sideloadly 対応の無署名 <span className="font-mono text-slate-100">aetheria-online.ipa</span> が自動生成されます。</li>
                    <li>生成された Artifact（<span className="font-mono text-slate-100">aetheria-ios-ipa</span>）をダウンロードして iPhone へ導入します。</li>
                  </ol>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleCopyAppUrl()}
                      className="min-h-[42px] px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
                    >
                      公開URLをコピー
                    </button>
                    <button
                      type="button"
                      data-testid="download-capacitor-config-btn"
                      onClick={handleDownloadCapacitorConfig}
                      className="min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold transition cursor-pointer whitespace-nowrap"
                    >
                      iOS Capacitor設定をDL
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: QR Code */}
            {activeTab === 'qr' && (
              <div className="flex flex-col items-center space-y-4 text-center">
                {(resolvedApkDownloadUrl || resolvedIpaDownloadUrl) && (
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
                      WebAPK / ゲーム起動用
                    </button>
                    {resolvedApkDownloadUrl && (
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
                    )}
                    {resolvedIpaDownloadUrl && (
                      <button
                        type="button"
                        onClick={() => setQrMode('ipa')}
                        className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                          qrMode === 'ipa'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        iOS IPA用
                      </button>
                    )}
                  </div>
                )}
                <p className="text-xs text-slate-300">
                  {qrMode === 'apk' && resolvedApkDownloadUrl
                    ? 'Androidスマホのカメラで読み取ると、配布用APKを直接ダウンロードできます。'
                    : qrMode === 'ipa' && resolvedIpaDownloadUrl
                    ? 'iPhoneのカメラで読み取ると、配布用IPAを直接ダウンロードできます。'
                    : 'スマホのカメラで読み取ってアクセスし、「即時導入」から横画面フルスクリーンアプリとして追加できます。'}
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
                  {qrMode === 'apk' && resolvedApkDownloadUrl
                    ? resolvedApkDownloadUrl
                    : qrMode === 'ipa' && resolvedIpaDownloadUrl
                    ? resolvedIpaDownloadUrl
                    : currentUrl}
                </div>
              </div>
            )}

            {/* Tab 4: Offline to Online Save Migration */}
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
      className="fixed bottom-3 left-3 z-40 rounded-lg border border-amber-400/70 bg-slate-950/95 px-3 py-1.5 text-xs font-bold text-amber-200 shadow-xl pointer-events-none"
    >
      オフラインモード · ローカルキャッシュで稼働中
    </div>
  );
};
