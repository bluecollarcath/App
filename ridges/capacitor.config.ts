import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  // The store ID: ridges.money reversed. Permanent once the app is created in either store.
  appId: 'money.ridges.app',
  appName: 'Ridges',
  webDir: 'dist-native',
  backgroundColor: '#f6f5f0',
  ios: {
    contentInset: 'never',
  },
  android: {
    // The app talks only to the HTTPS server set in VITE_API_URL.
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: false,
      launchShowDuration: 3000,
      backgroundColor: '#114538',
      showSpinner: false,
    },
    SystemBars: {
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
    },
  },
}

export default config
