import { describe, expect, it } from 'vitest'
import { decodeLayout, encodeLayout } from '../jinkei/layoutShare'
import { questions } from './logic'
import { buildQuizJinkeiUrl, quizToJinkeiLayout } from './toJinkei'

describe('quiz/toJinkei', () => {
  it('公開中の全クイズ問題について、変換可能な配置はすべて陣形ラボのdecodeLayoutで完全復元できる', () => {
    let convertible = 0
    for (const q of questions) {
      const layout = quizToJinkeiLayout(q)
      if (!layout) continue
      convertible++
      const token = encodeLayout(layout)
      const decoded = decodeLayout(token)
      expect(decoded, `No.${q.no} (${q.id}) should decode cleanly`).not.toBeNull()
      expect(decoded!.mode).toBe(layout.mode)
      expect(decoded!.players).toHaveLength(layout.players.length)
      expect(decoded!.activeIds).toHaveLength(1)
      expect(decoded!.players.some((p) => p.id === decoded!.activeIds[0])).toBe(true)
    }
    expect(convertible).toBeGreaterThan(0)
  })

  it('正解後の移動(answer.ev)がある問題では、移動後の座標が反映される', () => {
    const withAnswerMove = questions.find((q) => q.answer.ev.some((e) => e.k === 'move' && e.who && e.to))
    expect(withAnswerMove).toBeDefined()
    const layout = quizToJinkeiLayout(withAnswerMove!)
    expect(layout).not.toBeNull()
    const lastMove = [...withAnswerMove!.answer.ev]
      .sort((a, b) => (a.t0 ?? 0) - (b.t0 ?? 0))
      .reverse()
      .find((e) => e.k === 'move' && e.who && e.to)
    expect(lastMove?.to).toBeDefined()
    const matched = layout!.players.some(
      (p) => Math.abs(p.x - lastMove!.to![0]) < 0.01 && Math.abs(p.y - lastMove!.to![1]) < 0.01,
    )
    expect(matched).toBe(true)
  })

  it('生成されるURLは ?layout=...#/jinkei 形式になる', () => {
    const target = questions.find((q) => quizToJinkeiLayout(q) !== null)
    expect(target).toBeDefined()
    const url = buildQuizJinkeiUrl(target!, 'https://omicreate.github.io/softtennis-iq/#/quiz')
    expect(url).toContain('?layout=')
    expect(url).toContain('#/jinkei')
  })
})
