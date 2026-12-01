import { describe, expect, it } from 'vitest'
import { GOVERNANCE_PROMISES, INQUIRY_TOPICS, PARTNERSHIP_PLANS, PLATFORM_STATS } from './data'

describe('メーカー協賛・メディアキットデータ', () => {
  it('協賛3プランと問い合わせ4種別が揃い、誠実推薦ガバナンスが明記されている', () => {
    expect(PLATFORM_STATS.length).toBeGreaterThanOrEqual(4)
    expect(PARTNERSHIP_PLANS).toHaveLength(3)
    expect(INQUIRY_TOPICS).toHaveLength(4)
    expect(GOVERNANCE_PROMISES.some((g) => g.includes('推薦順位'))).toBe(true)
  })

  it('硬式テニス絵文字や禁止用語が混入していない', () => {
    const all = JSON.stringify({
      PLATFORM_STATS,
      PARTNERSHIP_PLANS,
      GOVERNANCE_PROMISES,
      INQUIRY_TOPICS,
    })
    expect(all).not.toMatch(/\u{1F3BE}|ハーフボレー/u)
  })
})
