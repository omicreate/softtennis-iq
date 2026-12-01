import { describe, expect, it } from 'vitest'
import { buildNextToolLinks } from './nextStepLinks'

describe('note/nextStepLinks', () => {
  it('3本以内の比率が高い試合では陣形ラボへの具体的な数値付き導線を出す', () => {
    const links = buildNextToolLinks({
      total: 10,
      ownLostByOwnError: 2,
      rallyShort: 7,
      rallyLong: 3,
    })
    expect(links[0].id).toBe('jinkei')
    expect(links[0].note).toContain('70%')
    expect(links[0].note).toContain('7/10本')
  })

  it('自チームミス比率が高い試合では局面クイズへの具体的な数値付き導線を出す', () => {
    const links = buildNextToolLinks({
      total: 10,
      ownLostByOwnError: 4,
      rallyShort: 2,
      rallyLong: 6,
    })
    expect(links[0].id).toBe('quiz')
    expect(links[0].note).toContain('40%')
    expect(links[0].note).toContain('4/10本')
  })

  it('記録が少ない試合でも壊れず2件のデフォルト導線を返す', () => {
    const links = buildNextToolLinks({
      total: 2,
      ownLostByOwnError: 1,
      rallyShort: 1,
      rallyLong: 0,
    })
    expect(links).toHaveLength(2)
    expect(links.map((l) => l.id)).toEqual(['jinkei', 'quiz'])
  })
})
