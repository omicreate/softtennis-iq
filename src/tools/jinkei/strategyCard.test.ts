import { describe, expect, it } from 'vitest'
import { RACKET_LENGTH } from './geometry'
import type { HoleSummary } from './geometry'
import { formatStrategySummary } from './strategyCard'

const sampleHole: HoleSummary = {
  shooterLabel: 'A後衛',
  opponentLabel: 'B後衛',
  opponentRole: 'back',
  courseLabel: '左コース',
  distance: RACKET_LENGTH * 3.2,
  tier: 'open',
}

describe('strategyCard.formatStrategySummary', () => {
  it('前提メモと守備の穴を分かりやすく整形する', () => {
    const out = formatStrategySummary({
      mode: 'doubles',
      junior: false,
      premise: '相手のセカンドサービス',
      holes: [sampleHole],
    })
    expect(out.badge).toBe('ダブルス・一般目安')
    expect(out.heading).toBe('前提：相手のセカンドサービス')
    expect(out.holeLines).toHaveLength(1)
    expect(out.holeLines[0].label).toBe('B後衛の左コース')
    expect(out.holeLines[0].metric).toBe('3.2本・届きにくい')
  })

  it('前提メモが空・ジュニア・シングルス・複数選手選択でも正しく整形する', () => {
    const second: HoleSummary = {
      shooterLabel: 'A前衛',
      opponentLabel: 'B前衛',
      opponentRole: 'front',
      courseLabel: 'センター',
      distance: RACKET_LENGTH * 1.8,
      tier: 'stretch',
    }
    const out = formatStrategySummary({
      mode: 'singles',
      junior: true,
      premise: '   ',
      holes: [sampleHole, second],
    })
    expect(out.badge).toBe('シングルス・ジュニア目安')
    expect(out.heading).toBe('今の陣形と守備の穴')
    expect(out.holeLines).toHaveLength(2)
    expect(out.holeLines[0].label).toBe('A後衛 → B後衛の左コース')
    expect(out.holeLines[1].metric).toBe('1.8本・ぎりぎり')
  })
})
