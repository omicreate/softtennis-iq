import { describe, expect, it } from 'vitest'
import { buildPairCardContent } from './pairCardImage'

describe('type/pairCardImage', () => {
  it('有効な2タイプからペア相性カード用データを組み立てる', () => {
    const out = buildPairCardContent('yomi-mae', 'mae-yomi')
    expect(out).not.toBeNull()
    expect(out!.myName).toBe('ポーチの狩人')
    expect(out!.partnerName).toBe('フェイントの名手')
    expect(out!.analysis.badge).toBe('黄金コンビ')
    expect(out!.myAxes).toBe('読み × 前へ')
  })

  it('不正なキーやプロトタイププロパティ名ではnullを返す', () => {
    expect(buildPairCardContent('invalid', 'yomi-mae')).toBeNull()
    expect(buildPairCardContent('yomi-mae', 'toString')).toBeNull()
    expect(buildPairCardContent('', '')).toBeNull()
  })
})
