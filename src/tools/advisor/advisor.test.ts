import { describe, expect, it } from 'vitest'
import {
  ADVISOR_THEMES,
  DIFFERENCE_FROM_HARD_TENNIS,
  NEW_MEMBER_GEAR_LETTER,
  buildAdvisorPlan,
  formatAdvisorPlanText,
} from './logic'

describe('未経験顧問・指導サポート', () => {
  it('どの時間・面数・人数・テーマでも4ブロックの合計時間が指定時間と完全に一致する', () => {
    for (const minutes of [60, 90, 120]) {
      for (const courts of [1, 2, 3]) {
        for (const players of [8, 14, 28]) {
          for (const theme of ADVISOR_THEMES) {
            const plan = buildAdvisorPlan(courts, players, minutes, theme.id)
            const total = plan.blocks.reduce((sum, b) => sum + b.minutes, 0)
            expect(total).toBe(minutes)
            expect(plan.playersPerCourt).toBeGreaterThanOrEqual(2)
          }
        }
      }
    }
  })

  it('1面あたりの人数が多いときは3班ローテーションを提案する', () => {
    const crowded = buildAdvisorPlan(1, 20, 90, 'front')
    expect(crowded.rotationRule).toContain('3班')
    const spacious = buildAdvisorPlan(3, 12, 90, 'front')
    expect(spacious.rotationRule).toContain('ペア単位')
  })

  it('禁止用語（ハーフボレー・立ち位置の厚い/薄い・硬式絵文字・出典名露出）が含まれない', () => {
    const allTexts = [
      JSON.stringify(ADVISOR_THEMES),
      JSON.stringify(DIFFERENCE_FROM_HARD_TENNIS),
      NEW_MEMBER_GEAR_LETTER,
      formatAdvisorPlanText(buildAdvisorPlan(2, 16, 90, 'front')),
    ].join('\n')

    expect(allTexts).not.toMatch(/ハーフボレー|縫い目|\u{1F3BE}|デュースサイド|アドサイド/u)
    expect(allTexts).not.toMatch(
      /JSTA|連盟|指導資料|手引き|マニュアル|研究|論文|合宿|公式基準|第46条/,
    )
  })
})
