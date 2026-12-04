import { afterEach, describe, expect, it, vi } from 'vitest'
import { burstConfetti, shouldReduceMotion } from './confetti'

function setupBrowserStubs(reduceMotion: boolean) {
  const appended: Array<{ attrs: Record<string, string>; removed: boolean }> = []
  const ctxMock = {
    scale: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    fillRect: vi.fn(),
    globalAlpha: 1,
    fillStyle: '',
  }

  vi.stubGlobal('window', {
    innerWidth: 390,
    innerHeight: 844,
    devicePixelRatio: 2,
    matchMedia: vi.fn().mockReturnValue({ matches: reduceMotion }),
  })
  vi.stubGlobal('requestAnimationFrame', vi.fn().mockReturnValue(123))
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  vi.stubGlobal('document', {
    createElement: vi.fn().mockImplementation(() => {
      const record = { attrs: {} as Record<string, string>, removed: false }
      return {
        dataset: {} as Record<string, string>,
        style: { cssText: '' },
        width: 0,
        height: 0,
        setAttribute: (k: string, v: string) => {
          record.attrs[k] = v
        },
        getContext: () => ctxMock,
        remove: () => {
          record.removed = true
        },
        _record: record,
      }
    }),
    body: {
      appendChild: vi.fn().mockImplementation((el: { _record: { attrs: Record<string, string>; removed: boolean } }) => {
        appended.push(el._record)
      }),
    },
  })

  return { appended, ctxMock }
}

describe('burstConfetti', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('window 未定義（Node/SSR環境）では安全に no-op になる', () => {
    expect(shouldReduceMotion()).toBe(true)
    const cancel = burstConfetti('pair')
    expect(() => cancel()).not.toThrow()
  })

  it('prefers-reduced-motion: reduce の場合は canvas を生成しない', () => {
    const { appended } = setupBrowserStubs(true)
    burstConfetti('pair')
    expect(appended).toHaveLength(0)
  })

  it('ペア発火で非干渉canvasを生成し、キャンセル時に完全クリーンアップする', () => {
    const { appended } = setupBrowserStubs(false)
    const cancel = burstConfetti('pair')
    expect(appended).toHaveLength(1)
    expect(appended[0].attrs['aria-hidden']).toBe('true')
    expect(appended[0].removed).toBe(false)

    cancel()
    expect(appended[0].removed).toBe(true)
    expect(cancelAnimationFrame).toHaveBeenCalledWith(123)
  })

  it('連続呼び出し時は前のcanvasを自動破棄してリークを防ぐ', () => {
    const { appended } = setupBrowserStubs(false)
    burstConfetti('normal')
    const cancel2 = burstConfetti('pair')
    expect(appended).toHaveLength(2)
    expect(appended[0].removed).toBe(true)
    expect(appended[1].removed).toBe(false)

    cancel2()
    expect(appended[1].removed).toBe(true)
  })
})
