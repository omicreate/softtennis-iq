import { isPositionFilter } from './roles'
import type { PositionFilter } from './roles'
import { isTypeKey } from './logic'

export const STORAGE_KEY = 'stiq-type-v1'
export const ROLE_STORAGE_KEY = 'stiq-type-role-v1'

/** 前回のタイプ（この端末のブラウザにだけ保存する） */
export function loadLast(): string | null {
  try {
    const k = localStorage.getItem(STORAGE_KEY)
    return isTypeKey(k) ? k : null
  } catch {
    return null
  }
}

export function saveLast(key: string) {
  try {
    localStorage.setItem(STORAGE_KEY, key)
  } catch {
    // 保存できない環境（プライベートモード等）でも診断はできる
  }
}

/** 選択済みのポジション・陣形（前衛／後衛／ダブル前衛／ダブル後衛／オールラウンド／シングラー／未定） */
export function loadRole(): PositionFilter {
  try {
    const r = localStorage.getItem(ROLE_STORAGE_KEY)
    return isPositionFilter(r) ? r : 'auto'
  } catch {
    return 'auto'
  }
}

export function saveRole(role: PositionFilter) {
  try {
    localStorage.setItem(ROLE_STORAGE_KEY, role)
  } catch {
    // 保存できない環境でも動作継続
  }
}
