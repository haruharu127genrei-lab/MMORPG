const serverUrl = process.env.CAPACITOR_SERVER_URL?.trim();

const config = {
  appId: 'app.aetheriaonline.mmorpg',
  appName: 'Aetheria Online',
  webDir: 'dist',
  backgroundColor: '#0a1024',
  server: serverUrl
    ? {
        url: serverUrl,
        cleartext: false,
      }
    : {
        iosScheme: 'aetheria',
        androidScheme: 'https',
      },
  ios: {
    contentInset: 'never',
    allowsLinkPreview: false,
    scrollEnabled: false,
    backgroundColor: '#0a1024',
    preferredContentMode: 'mobile',
  },
  android: {
    backgroundColor: '#0a1024',
    allowMixedContent: false,
  },
};

export default config;
