import { Capacitor } from '@capacitor/core'

/** 'ios' | 'android' inside the store apps, 'web' in a browser or home-screen install. */
export const platform = Capacitor.getPlatform() as 'ios' | 'android' | 'web'
export const isNative = platform !== 'web'

/** Name of the store that bills subscriptions on this platform, for user-facing text. */
export const storeName = platform === 'ios' ? 'the App Store' : platform === 'android' ? 'Google Play' : null
