/** ソフトテニス実戦のポジション・陣形フィルタ（軽量・依存ゼロ。Homeからも安全に参照可能） */
export type PositionFilter =
  | 'auto'
  | '前衛'
  | '後衛'
  | 'ダブル前衛'
  | 'ダブル後衛'
  | 'オールラウンド'
  | 'シングラー'
  | '未定'

export interface RoleMeta {
  value: PositionFilter
  label: string
  formationTip?: string
}

export const ROLE_OPTIONS: readonly RoleMeta[] = [
  { value: 'auto', label: 'タイプ基準' },
  { value: '前衛', label: '前衛' },
  { value: '後衛', label: '後衛' },
  {
    value: 'ダブル前衛',
    label: 'ダブル前衛',
    formationTip:
      '2人でネット前を取り時間を奪う現代陣形。サーブ・レシーブ直後の速い展開で振り遅れない先軽・操作性重視のバランスと弾き・球持ちの両立が鍵。',
  },
  {
    value: 'ダブル後衛',
    label: 'ダブル後衛',
    formationTip:
      '2人でベースラインを守り、中ロブ・深いロブとカウンターで相手前衛を封じる陣形。連戦でもロブが浅くならない飛びと収まりの良い回転性能が武器。',
  },
  {
    value: 'オールラウンド',
    label: 'オールラウンド',
    formationTip:
      '前衛ボレーと後衛ストロークを1本でこなす流動スタイル。極端な先重・先軽を避けたイーブンバランスの前後衛兼用スペック＋中庸テンションが最も実戦的。',
  },
  {
    value: 'シングラー',
    label: 'シングラー',
    formationTip:
      'コート全面を1人でカバーし、深い配球からネットダッシュまで決めるスタイル。振り切れる操作性とコース再現性を両立するバランス選びが勝敗を分ける。',
  },
  { value: '未定', label: '未定・入門' },
] as const

export const VALID_POSITION_FILTERS: readonly PositionFilter[] = ROLE_OPTIONS.map((r) => r.value)

export function isPositionFilter(v: unknown): v is PositionFilter {
  return typeof v === 'string' && (VALID_POSITION_FILTERS as readonly string[]).includes(v)
}

export function roleLabelOf(role: PositionFilter): string {
  return ROLE_OPTIONS.find((r) => r.value === role)?.label ?? 'タイプ基準'
}
