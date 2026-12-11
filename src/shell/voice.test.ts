import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  answerKey,
  buildVoicePayload,
  isVoiceOptedOut,
  isWeekSkipped,
  loadAnswered,
  loadVoiceContext,
  markAnswered,
  markWeekSkipped,
  saveVoiceContext,
} from './voice'
import { cleanVoiceText, validateFreeText } from './voiceQuestions'

function stubBrowser(opts: { dnt?: string; gpc?: boolean; trackingOff?: boolean } = {}) {
  const store = new Map<string, string>()
  if (opts.trackingOff) store.set('stiq-track-off', '1')
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v)
    },
    removeItem: (k: string) => {
      store.delete(k)
    },
  })
  vi.stubGlobal('navigator', {
    doNotTrack: opts.dnt ?? '0',
    globalPrivacyControl: opts.gpc ?? false,
  })
  return store
}

describe('server-driven voiceQuestions & voice payload', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('validateFreeText sanitizes text and blocks formula prefixes & >40 chars', () => {
    expect(cleanVoiceText('  <前衛の>\nポーチ  ')).toBe('前衛のポーチ')
    expect(validateFreeText('  <前衛の>ポーチ  ')).toEqual({ ok: true, t: '前衛のポーチ' })
    expect(validateFreeText('').ok).toBe(false)
    expect(validateFreeText('=SUM(A1)').ok).toBe(false)
    expect(validateFreeText('+1+1').ok).toBe(false)
    expect(validateFreeText('あ'.repeat(41)).ok).toBe(false)
  })

  it('buildVoicePayload includes wk and ctx_role/ctx_region appropriately', () => {
    const p1 = buildVoicePayload('2026-12-14', 'role', ['hs'], undefined, { role: 'jhs', region: 'kanto' })
    expect(p1).toEqual({ wk: '2026-12-14', q: 'role', a: ['hs'], ctx_region: 'kanto', v: '0.1.0' })

    const p2 = buildVoicePayload('2026-12-14', 'indoor_surface', ['gym_wood'], undefined, {
      role: 'hs',
      region: 'hokkaido',
    })
    expect(p2).toEqual({
      wk: '2026-12-14',
      q: 'indoor_surface',
      a: ['gym_wood'],
      ctx_role: 'hs',
      ctx_region: 'hokkaido',
      v: '0.1.0',
    })
  })

  it('persists answered/skip keys per week and respects opt-out', () => {
    stubBrowser({ trackingOff: true })
    expect(isVoiceOptedOut()).toBe(true)

    stubBrowser({ dnt: '1' })
    expect(isVoiceOptedOut()).toBe(true)

    stubBrowser({ gpc: true })
    expect(isVoiceOptedOut()).toBe(true)

    stubBrowser()
    expect(isVoiceOptedOut()).toBe(false)
    markAnswered('2026-12-14', 'indoor_surface')
    expect(loadAnswered()).toEqual([answerKey('2026-12-14', 'indoor_surface')])
    markWeekSkipped('2026-12-14', 'indoor_surface')
    expect(isWeekSkipped('2026-12-14', 'indoor_surface')).toBe(true)
    expect(isWeekSkipped('2026-12-21', 'indoor_surface')).toBe(false)
    saveVoiceContext('role', ['jhs'])
    saveVoiceContext('region', ['kinki'])
    expect(loadVoiceContext()).toEqual({ role: 'jhs', region: 'kinki' })
  })
})
