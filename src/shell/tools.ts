export type ToolId = 'type' | 'quiz' | 'drill' | 'jinkei' | 'note'

export interface ToolInfo {
  id: ToolId
  name: string
  lead: string
  /** 'ready' はこのアプリ内で動く。'legacy' は刷新前のため現行版へ案内する */
  status: 'ready' | 'legacy'
  legacyUrl: string
  /** 流入計測で使うアプリ名（旧アプリと同じ名前にして集計を続ける） */
  trackName: string
}

export const tools: ToolInfo[] = [
  {
    id: 'type',
    name: 'タイプ診断',
    lead: '12問で、あなたのプレースタイルを30タイプから。相性のいいペアも',
    status: 'ready',
    legacyUrl: '',
    trackName: 'softtennis-type',
  },
  {
    id: 'quiz',
    name: '局面クイズ',
    lead: '動画の戦術問題を、毎日1問。正解の動きと理由まで',
    status: 'ready',
    legacyUrl: '',
    trackName: 'softtennis-quiz',
  },
  {
    id: 'drill',
    name: 'ルールドリル',
    lead: '審判のコールや点数の数え方を、4択10問で確かめる',
    status: 'ready',
    legacyUrl: 'https://omicreate.github.io/soft-tennis-rule-drill/',
    trackName: 'soft-tennis-rule-drill',
  },
  {
    id: 'jinkei',
    name: '陣形ラボ',
    lead: '配置をドラッグして、守備の穴をラケット何本分かで読む',
    status: 'ready',
    legacyUrl: 'https://omicreate.github.io/jinkei-lab/',
    trackName: 'jinkei-lab',
  },
  {
    id: 'note',
    name: '試合ノート',
    lead: '外から試合を記録して、得点とミスの傾向を振り返る',
    status: 'ready',
    legacyUrl: 'https://omicreate.github.io/soft-tennis-note/',
    trackName: 'soft-tennis-note',
  },
]

export const toolById = (id: string) => tools.find((t) => t.id === id)

/** 顧問サポート・協賛窓口を含む画面ごとの流入計測アプリ名を解決する */
export function trackNameForRoute(firstSegment: string | undefined): string {
  if (!firstSegment) return 'softtennis-iq'
  const tool = toolById(firstSegment)
  if (tool) return tool.trackName
  if (firstSegment === 'advisor') return 'softtennis-advisor'
  if (firstSegment === 'partners') return 'softtennis-partners'
  return 'softtennis-iq'
}
