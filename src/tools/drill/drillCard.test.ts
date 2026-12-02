import { describe, expect, it } from 'vitest'
import { drillRankOf } from './drillCard'

describe('drillRankOf', () => {
  it('満点は S ランクになる', () => {
    expect(drillRankOf(10, 10)).toMatchObject({ rank: 'S', pct: 100 })
    expect(drillRankOf(1, 1)).toMatchObject({ rank: 'S', pct: 100 })
  })

  it('80% 以上 100% 未満は A ランクになる', () => {
    expect(drillRankOf(9, 10)).toMatchObject({ rank: 'A', pct: 90 })
    expect(drillRankOf(8, 10)).toMatchObject({ rank: 'A', pct: 80 })
  })

  it('60% 以上 80% 未満は B ランクになる', () => {
    expect(drillRankOf(7, 10)).toMatchObject({ rank: 'B', pct: 70 })
    expect(drillRankOf(6, 10)).toMatchObject({ rank: 'B', pct: 60 })
  })

  it('60% 未満および 0 問は C ランクになる', () => {
    expect(drillRankOf(5, 10)).toMatchObject({ rank: 'C', pct: 50 })
    expect(drillRankOf(0, 10)).toMatchObject({ rank: 'C', pct: 0 })
    expect(drillRankOf(0, 0)).toMatchObject({ rank: 'C', pct: 0 })
  })

  it('全ランクの文言に非公式用語（主審・線審）を含まない', () => {
    for (const [s, t] of [
      [10, 10],
      [8, 10],
      [6, 10],
      [2, 10],
      [0, 0],
    ]) {
      const r = drillRankOf(s, t)
      expect(`${r.title}${r.sub}`).not.toMatch(/主審|線審/)
    }
  })
})
