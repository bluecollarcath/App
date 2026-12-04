import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  // The store ID. It can't be changed after the first upload to either store, so if you own a domain,
  // switch this to its reverse form (yourdomain.com → com.yourdomain.ridges) before that.
  appId: 'app.ridges.money',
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
      backgroundColor: '#063a2c',
      showSpinner: false,
    },
    SystemBars: {
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
    },
  },
}

export default config
