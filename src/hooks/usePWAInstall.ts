import { useEffect, useState, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface ScreenOrientationWithLock {
  lock?: (orientation: 'landscape' | 'portrait' | 'any') => Promise<void>;
}

export type IOSBrowserKind = 'safari' | 'in_app' | 'other_browser' | null;

export interface IOSBrowserDetectionResult {
  isIOS: boolean;
  isStandalone: boolean;
  isIOSInAppBrowser: boolean;
  iosBrowserKind: IOSBrowserKind;
  inAppBrowserName: string | null;
  shouldShowIOSInstallBanner: boolean;
}

/**
 * Pure, unit-testable detector for iPhone/iPad Safari vs in-app browsers (Discord/LINE/X/etc.)
 * and standalone PWA launch mode.
 */
export function detectIOSBrowserEnvironment(
  userAgent: string,
  maxTouchPoints: number = 0,
  isStandalone: boolean = false
): IOSBrowserDetectionResult {
  const ua = (userAgent || '').toLowerCase();
  const isIOS =
    /iphone|ipad|ipod/.test(ua) ||
    (ua.includes('macintosh') && maxTouchPoints > 1);

  if (!isIOS) {
    return {
      isIOS: false,
      isStandalone,
      isIOSInAppBrowser: false,
      iosBrowserKind: null,
      inAppBrowserName: null,
      shouldShowIOSInstallBanner: false,
    };
  }

  // Known social/chat in-app WebViews on iOS
  let inAppName: string | null = null;
  if (/discord/.test(ua)) {
    inAppName = 'Discord';
  } else if (/\bline\//.test(ua) || /liff/.test(ua)) {
    inAppName = 'LINE';
  } else if (/twitter/.test(ua) || /\bx\//.test(ua)) {
    inAppName = 'X (Twitter)';
  } else if (/instagram/.test(ua)) {
    inAppName = 'Instagram';
  } else if (/fban|fbav|fb_iab|messenger/.test(ua)) {
    inAppName = 'Facebook';
  } else if (/tiktok|bytedance|musical_ly/.test(ua)) {
    inAppName = 'TikTok';
  } else if (/slack/.test(ua)) {
    inAppName = 'Slack';
  } else if (/micromessenger/.test(ua)) {
    inAppName = 'WeChat';
  } else if (/yjapp|yahoo/.test(ua)) {
    inAppName = 'Yahoo!アプリ';
  }

  const isOtherIOSBrowser = /crios|fxios|edgios|opios|gsa\/|duckduckgo|brave/.test(ua);
  const hasSafariToken = /safari/.test(ua) && /version\//.test(ua);

  let iosBrowserKind: IOSBrowserKind;
  let isIOSInAppBrowser = false;

  if (inAppName) {
    iosBrowserKind = 'in_app';
    isIOSInAppBrowser = true;
  } else if (isOtherIOSBrowser) {
    iosBrowserKind = 'other_browser';
    isIOSInAppBrowser = true;
    if (/crios/.test(ua)) inAppName = 'Chrome';
    else if (/fxios/.test(ua)) inAppName = 'Firefox';
    else if (/edgios/.test(ua)) inAppName = 'Edge';
    else if (/gsa\//.test(ua)) inAppName = 'Googleアプリ';
    else inAppName = 'Safari以外のブラウザ';
  } else if (!hasSafariToken) {
    // Generic iOS WKWebView (e.g., Discord/X/LINE/custom app WebView that strips Version/Safari)
    iosBrowserKind = 'in_app';
    isIOSInAppBrowser = true;
    inAppName = 'アプリ内ブラウザ';
  } else {
    iosBrowserKind = 'safari';
    isIOSInAppBrowser = false;
  }

  return {
    isIOS: true,
    isStandalone,
    isIOSInAppBrowser,
    iosBrowserKind,
    inAppBrowserName: inAppName,
    shouldShowIOSInstallBanner: !isStandalone,
  };
}

export async function requestLandscapeFullscreen(): Promise<{
  fullscreen: boolean;
  landscapeLocked: boolean;
}> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { fullscreen: false, landscapeLocked: false };
  }
  let fullscreen = Boolean(document.fullscreenElement);
  let landscapeLocked = false;

  if (!fullscreen) {
    try {
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
      };
      if (typeof el.requestFullscreen === 'function') {
        await el.requestFullscreen();
        fullscreen = true;
      } else if (typeof el.webkitRequestFullscreen === 'function') {
        await el.webkitRequestFullscreen();
        fullscreen = true;
      }
    } catch {
      // Browsers such as iOS Safari or iframe sandboxes may reject fullscreen; fail gracefully.
    }
  }

  try {
    const orientation = window.screen?.orientation as ScreenOrientationWithLock | undefined;
    if (orientation && typeof orientation.lock === 'function') {
      await orientation.lock('landscape');
      landscapeLocked = true;
    }
  } catch {
    // Orientation lock requires fullscreen/PWA context on supported browsers; ignore cleanly.
  }

  return { fullscreen, landscapeLocked };
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isIOSInAppBrowser, setIsIOSInAppBrowser] = useState(false);
  const [iosBrowserKind, setIosBrowserKind] = useState<IOSBrowserKind>(null);
  const [inAppBrowserName, setInAppBrowserName] = useState<string | null>(null);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const standaloneOrFullscreenMatch = Boolean(
      window.matchMedia?.('(display-mode: fullscreen)')?.matches ||
        window.matchMedia?.('(display-mode: standalone)')?.matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true
    );
    setIsInstalled(standaloneOrFullscreenMatch);

    const ua = window.navigator.userAgent || '';
    const iosEnv = detectIOSBrowserEnvironment(
      ua,
      navigator.maxTouchPoints || 0,
      standaloneOrFullscreenMatch
    );
    const androidDevice = /android/i.test(ua);
    const touchCapable =
      iosEnv.isIOS ||
      androidDevice ||
      window.matchMedia?.('(pointer: coarse)')?.matches ||
      navigator.maxTouchPoints > 0;

    setIsIOS(iosEnv.isIOS);
    setIsIOSInAppBrowser(iosEnv.isIOSInAppBrowser);
    setIosBrowserKind(iosEnv.iosBrowserKind);
    setInAppBrowserName(iosEnv.inAppBrowserName);
    setIsAndroid(androidDevice);
    setIsTouchDevice(Boolean(touchCapable));

    const syncViewportState = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    syncViewportState();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('resize', syncViewportState);
    window.addEventListener('orientationchange', syncViewportState);
    document.addEventListener('fullscreenchange', syncViewportState);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('resize', syncViewportState);
      window.removeEventListener('orientationchange', syncViewportState);
      document.removeEventListener('fullscreenchange', syncViewportState);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const enterLandscapeFullscreen = useCallback(async () => {
    const res = await requestLandscapeFullscreen();
    if (res.fullscreen) {
      setIsFullscreen(true);
    }
    return res;
  }, []);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    isIOSInAppBrowser,
    iosBrowserKind,
    inAppBrowserName,
    isAndroid,
    isTouchDevice,
    isPortrait,
    isFullscreen,
    install,
    enterLandscapeFullscreen,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
