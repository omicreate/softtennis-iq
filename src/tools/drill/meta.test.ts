import { describe, expect, it } from 'vitest'
import { DRILL_QUESTION_COUNT } from './meta'
import { questions } from './questions'

describe('ルールドリル軽量メタ情報', () => {
  it('ホーム表示用の問題数定数が実問題数と完全に一致する', () => {
    expect(DRILL_QUESTION_COUNT).toBe(questions.length)
  })
})
