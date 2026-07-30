type AnalyticsPayload = Record<string, string | number | boolean | null | undefined>

const LOG_KEY = 'ppt_analytics_log'

function readLog(): { event: string; payload: AnalyticsPayload; at: string }[] {
  try {
    const raw = sessionStorage.getItem(LOG_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeLog(entries: { event: string; payload: AnalyticsPayload; at: string }[]) {
  try {
    sessionStorage.setItem(LOG_KEY, JSON.stringify(entries.slice(-40)))
  } catch {
    // ignore quota / private mode
  }
}

/** Demo analytics shim — swap for GA4 / Mixpanel in production. */
export function track(event: string, payload: AnalyticsPayload = {}) {
  const entry = { event, payload, at: new Date().toISOString() }
  const next = [...readLog(), entry]
  writeLog(next)

  if (import.meta.env.DEV) {
    console.info('[analytics]', event, payload)
  }

  window.dispatchEvent(new CustomEvent('ppt:analytics', { detail: entry }))
}

export function getAnalyticsLog() {
  return readLog()
}
