import { APP_VERSION } from './track'
import { isTrackingOff } from './trackSetting'
import { type CurrentQuestionPayload, validateFreeText } from './voiceQuestions'

export const VOICE_BASE = 'https://stiq-voice.omicreate-stiq.workers.dev'

const ANSWERED_KEY = 'stiq-voice-answered'
const SKIP_KEY = 'stiq-voice-skip'
const CTX_KEY = 'stiq-voice-ctx'
const FETCH_TIMEOUT_MS = 4000

export interface VoiceContext {
  role?: string
  region?: string
}

export interface VoicePayload {
  wk: string
  q: string
  a: string[]
  t?: string
  ctx_role?: string
  ctx_region?: string
  v: string
}

export function answerKey(wk: string, qId: string): string {
  return `${wk}:${qId}`
}

export function isVoiceOptedOut(): boolean {
  try {
    if (isTrackingOff()) return true
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
    if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return true
  } catch {
    // 判定できない場合は通常どおり表示する
  }
  return false
}

export function loadAnswered(): string[] {
  try {
    const raw = localStorage.getItem(ANSWERED_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x): x is string => typeof x === 'string')
  } catch {
    return []
  }
}

export function markAnswered(wk: string, qId: string): string[] {
  const key = answerKey(wk, qId)
  const prev = loadAnswered()
  if (prev.includes(key)) return prev
  const next = [...prev, key]
  try {
    localStorage.setItem(ANSWERED_KEY, JSON.stringify(next))
  } catch {
    // 保存できなくてもアプリは止めない
  }
  return next
}

export function isWeekSkipped(wk: string, qId: string): boolean {
  try {
    return localStorage.getItem(SKIP_KEY) === answerKey(wk, qId)
  } catch {
    return false
  }
}

export function markWeekSkipped(wk: string, qId: string): void {
  try {
    localStorage.setItem(SKIP_KEY, answerKey(wk, qId))
  } catch {
    // 保存できなくてもアプリは止めない
  }
}

export function loadVoiceContext(): VoiceContext {
  try {
    const raw = localStorage.getItem(CTX_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const ctx: VoiceContext = {}
    if (typeof parsed.role === 'string') ctx.role = parsed.role
    if (typeof parsed.region === 'string') ctx.region = parsed.region
    return ctx
  } catch {
    return {}
  }
}

export function saveVoiceContext(qId: string, a: readonly string[]): void {
  if (qId !== 'role' && qId !== 'region') return
  const val = a[0]
  if (!val) return
  try {
    const next = { ...loadVoiceContext(), [qId]: val }
    localStorage.setItem(CTX_KEY, JSON.stringify(next))
  } catch {
    // 保存できなくてもアプリは止めない
  }
}

export function buildVoicePayload(
  wk: string,
  qId: string,
  a: readonly string[],
  t?: string,
  ctx?: VoiceContext,
): VoicePayload {
  const payload: VoicePayload = {
    wk,
    q: qId,
    a: [...a],
    v: APP_VERSION,
  }
  if (t) payload.t = t
  if (ctx?.role && qId !== 'role') payload.ctx_role = ctx.role
  if (ctx?.region && qId !== 'region') payload.ctx_region = ctx.region
  return payload
}

export async function fetchCurrentQuestion(): Promise<CurrentQuestionPayload | null> {
  try {
    if (isVoiceOptedOut() || import.meta.env.DEV) return null
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS)
    try {
      const res = await fetch(`${VOICE_BASE}/v1/current`, {
        method: 'GET',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: ctrl.signal,
      })
      if (!res.ok) return null
      const data = (await res.json()) as Partial<CurrentQuestionPayload>
      if (!data?.wk || !data?.question?.id || !Array.isArray(data?.question?.options)) {
        return null
      }
      return data as CurrentQuestionPayload
    } finally {
      clearTimeout(timer)
    }
  } catch {
    return null
  }
}

export async function sendVoice(
  wk: string,
  qId: string,
  selected: readonly string[],
  freeText?: string,
): Promise<boolean> {
  try {
    if (isVoiceOptedOut()) return false

    let a: string[] = [...selected]
    let cleanText: string | undefined
    if (qId === 'free_worry') {
      const check = validateFreeText(freeText ?? '')
      if (!check.ok) return false
      a = []
      cleanText = check.t
    } else if (a.length !== 1 || !a[0]) {
      return false
    }

    const ctx = loadVoiceContext()
    const payload = buildVoicePayload(wk, qId, a, cleanText, ctx)

    if (import.meta.env.DEV) {
      saveVoiceContext(qId, a)
      markAnswered(wk, qId)
      return true
    }

    const res = await fetch(`${VOICE_BASE}/v1/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (!res.ok) return false

    saveVoiceContext(qId, a)
    markAnswered(wk, qId)
    return true
  } catch {
    return false
  }
}
