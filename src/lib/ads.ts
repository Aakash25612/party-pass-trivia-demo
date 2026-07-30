import { track } from './analytics'

export type AdKind = 'interstitial' | 'rewarded'

export interface AdResult {
  kind: AdKind
  completed: boolean
  rewardGranted: boolean
}

/**
 * Demo AdMob facade. In a real React Native build this would wrap
 * react-native-google-mobile-ads. Here we simulate load → show → close.
 */
export async function showAd(kind: AdKind, seconds = kind === 'rewarded' ? 4 : 2.5): Promise<AdResult> {
  track('ad_requested', { kind })
  await wait(320)
  track('ad_loaded', { kind })
  track('ad_shown', { kind })

  await wait(seconds * 1000)

  const completed = true
  const rewardGranted = kind === 'rewarded' && completed
  track(kind === 'rewarded' ? 'ad_rewarded' : 'ad_closed', {
    kind,
    completed,
    rewardGranted,
  })

  return { kind, completed, rewardGranted }
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
