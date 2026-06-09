export const MAX_LOGIN_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000 // 15 minutes

interface AttemptRecord {
  count: number
  firstAttempt: number
  blockedUntil?: number
}

declare global {
  // eslint-disable-next-line no-var
  var __rateLimits: Map<string, AttemptRecord> | undefined
}

function getStore(): Map<string, AttemptRecord> {
  if (!global.__rateLimits) {
    global.__rateLimits = new Map()
  }
  return global.__rateLimits
}

export interface RateLimitResult {
  allowed: boolean
  remainingAttempts: number
  blockedUntil?: Date
}

export function checkRateLimit(key: string): RateLimitResult {
  const now = Date.now()
  const store = getStore()
  const record = store.get(key)

  if (!record) {
    return { allowed: true, remainingAttempts: MAX_LOGIN_ATTEMPTS }
  }

  // Blocked window active
  if (record.blockedUntil && now < record.blockedUntil) {
    return {
      allowed: false,
      remainingAttempts: 0,
      blockedUntil: new Date(record.blockedUntil),
    }
  }

  // Window expired — reset
  if (now - record.firstAttempt > WINDOW_MS) {
    store.delete(key)
    return { allowed: true, remainingAttempts: MAX_LOGIN_ATTEMPTS }
  }

  const remaining = MAX_LOGIN_ATTEMPTS - record.count
  return { allowed: remaining > 0, remainingAttempts: Math.max(0, remaining) }
}

export function recordFailedAttempt(key: string): void {
  const now = Date.now()
  const store = getStore()
  const record = store.get(key)

  if (!record || now - record.firstAttempt > WINDOW_MS) {
    store.set(key, { count: 1, firstAttempt: now })
    return
  }

  const newCount = record.count + 1
  if (newCount >= MAX_LOGIN_ATTEMPTS) {
    store.set(key, { ...record, count: newCount, blockedUntil: now + WINDOW_MS })
  } else {
    store.set(key, { ...record, count: newCount })
  }
}

export function clearAttempts(key: string): void {
  getStore().delete(key)
}
