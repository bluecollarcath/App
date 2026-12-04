import { SystemBars, SystemBarsStyle } from '@capacitor/core'
import { App } from '@capacitor/app'
import { SplashScreen } from '@capacitor/splash-screen'

/** Store-app setup: status bar colours, splash screen, and the Android back button. */
export function startNative() {
  // Dark status-bar text on the app's light paper background.
  SystemBars.setStyle({ style: SystemBarsStyle.Light }).catch(() => {})

  // Hide the splash once the first screen has painted.
  requestAnimationFrame(() => SplashScreen.hide().catch(() => {}))

  // Android back: go back a screen, or leave the app from the home screen.
  App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack && window.location.pathname !== '/') window.history.back()
    else App.exitApp()
  })
}
