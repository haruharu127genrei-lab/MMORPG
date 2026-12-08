export interface CapacitorAppConfig {
  appId: string;
  appName: string;
  webDir: string;
  bundledWebRuntime?: boolean;
  server?: {
    url?: string;
    cleartext?: boolean;
    androidScheme?: 'https' | 'http';
  };
  android?: {
    backgroundColor?: string;
    allowMixedContent?: boolean;
    captureInput?: boolean;
    webContentsDebuggingEnabled?: boolean;
  };
}

/**
 * Capacitor configuration for building an Android APK of Aetheria Online.
 *
 * Offline-bundled build (default):
 *   npm run build && npx cap sync android && cd android && ./gradlew assembleDebug
 *
 * Remote-hosted live server build (set CAPACITOR_SERVER_URL before sync):
 *   CAPACITOR_SERVER_URL="https://your-app-url" npx cap sync android
 */
const config: CapacitorAppConfig = {
  appId: 'app.aetheriaonline.mmorpg',
  appName: 'Aetheria Online',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    ...(process.env.CAPACITOR_SERVER_URL
      ? { url: process.env.CAPACITOR_SERVER_URL, cleartext: false }
      : {}),
  },
  android: {
    backgroundColor: '#0a1024',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
