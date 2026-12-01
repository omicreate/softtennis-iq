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
      expect(decoded!.activeIds.length).toBeGreaterThan(0)
    }
    expect(convertible).toBeGreaterThan(0)
  })

  it('生成されるURLは ?layout=...#/jinkei 形式になる', () => {
    const target = questions.find((q) => quizToJinkeiLayout(q) !== null)
    expect(target).toBeDefined()
    const url = buildQuizJinkeiUrl(target!, 'https://omicreate.github.io/softtennis-iq/#/quiz')
    expect(url).toContain('?layout=')
    expect(url).toContain('#/jinkei')
  })
})
