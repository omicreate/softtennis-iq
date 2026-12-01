// 試合ノートの集計結果（事実の数字のみ）から、次に開くと役立つアプリ内ツールを提案する
// 3本以内の閾値は既存分析エンジン（65%以上・3本以上）と完全一致させる。
import { href } from '../../shell/route'

export interface NoteMetricsInput {
  total: number
  ownLostByOwnError: number
  rallyShort: number
  rallyLong: number
}

export interface NextToolLink {
  id: 'jinkei' | 'quiz' | 'type'
  title: string
  note: string
  to: string
}

export function buildNextToolLinks(input: NoteMetricsInput): NextToolLink[] {
  const links: NextToolLink[] = []
  const rallyTotal = input.rallyShort + input.rallyLong

  if (rallyTotal >= 3 && input.rallyShort / rallyTotal >= 0.65) {
    const pct = Math.round((input.rallyShort / rallyTotal) * 100)
    links.push({
      id: 'jinkei',
      title: '陣形ラボで3本目の立ち位置を確認',
      note: `3本以内の決着が${pct}%（${input.rallyShort}/${rallyTotal}本）。サービス・レシーブ直後の守備の穴をコートで確認できます。`,
      to: href('jinkei'),
    })
  }

  if (input.total >= 4 && input.ownLostByOwnError / input.total >= 0.35) {
    const pct = Math.round((input.ownLostByOwnError / input.total) * 100)
    links.push({
      id: 'quiz',
      title: '局面クイズで判断の基準を復習',
      note: `ミスによる失点が全ポイントの${pct}%（${input.ownLostByOwnError}/${input.total}本）。苦しい場面のコース選択を1問ずつ確かめられます。`,
      to: href('quiz'),
    })
  }

  if (links.length === 0) {
    links.push({
      id: 'jinkei',
      title: '陣形ラボで作戦カードを作る',
      note: '試合で見えた相手の空きコースをコートに並べて、ペアへ画像で共有できます。',
      to: href('jinkei'),
    })
  }

  if (links.length < 2) {
    links.push({
      id: 'quiz',
      title: '局面クイズで配球の引き出しを増やす',
      note: '実戦の1場面から、次の1本のセオリーと理由を確認できます。',
      to: href('quiz'),
    })
  }

  return links.slice(0, 2)
}
