import { AXIS_INFO, COMP, TYPES } from './data'
import type { Axis } from './data'
import { matchOf, plainName } from './logic'

export interface PairAnalysis {
  badge: string
  headline: string
  strength: string
  scene: string
  tip: string
}

const AXIS_ROLE: Record<Axis, string> = {
  kou: '決定力のある強打で主導権を握る',
  neba: 'ミスなくつないで相手を崩す',
  yomi: '相手のコースと癖を読んで先回りする',
  mae: 'ネット前の圧力と決定力で仕留める',
  pea: '声掛けと連動でペアの良さを引き出す',
  kodawari: '再現性の高い配球・フォームで試合を組み立てる',
}

const PAIR_TIP: Record<Axis, string> = {
  kou: '強打が続くときほど、1本ロブや緩急を混ぜる合図を決めておくと崩れにくい。',
  neba: '長いラリーで主導権を取る「仕掛けの合図」を1つ決めると得点力が一段上がる。',
  yomi: '読んだコースをポイント間にひと言共有すると、2人の連動スピードが倍になる。',
  mae: '前衛が出るタイミングと後衛のフォロー方向をサーブ前に確認しておくと盤石。',
  pea: '声を掛け合うだけでなく、競った場面で「誰が決めるか」の役割を明確にしよう。',
  kodawari: '試合中は細かいフォーム修正より、今入っているコースを優先してシンプルに戦おう。',
}

export function analyzePair(myKey: string, partnerKey: string): PairAnalysis {
  const [myMain, mySub] = myKey.split('-') as [Axis, Axis]
  const [pMain, pSub] = partnerKey.split('-') as [Axis, Axis]
  const ideal = matchOf(myKey)

  const isExactIdeal = partnerKey === ideal
  const isMainComp = COMP[myMain] === pMain || COMP[pMain] === myMain
  const isSameMain = myMain === pMain

  let badge = '補完シナジー型'
  let headline = `${AXIS_INFO[myMain].name} × ${AXIS_INFO[pMain].name} のバランスコンビ`
  let scene = `あなたが${AXIS_ROLE[myMain]}間に、ペアが${AXIS_ROLE[pMain]}ことで、相手に的を絞らせない展開が作れる。`

  if (isExactIdeal) {
    badge = '黄金コンビ'
    headline = 'お互いの強みが最も噛み合う理想ペア'
    scene = `あなたの「${AXIS_INFO[myMain].name}・${AXIS_INFO[mySub].name}」とペアの「${AXIS_INFO[pMain].name}・${AXIS_INFO[pSub].name}」が綺麗に補い合い、3本目攻撃から長いラリーまで隙が少ない。`
  } else if (isMainComp) {
    badge = '攻守バランス型'
    headline = '足りないピースを自然に埋め合うコンビ'
    scene = `主軸の「${AXIS_INFO[myMain].name}」と「${AXIS_INFO[pMain].name}」が対になっているため、流れが悪いときも役割を切り替えやすい。`
  } else if (isSameMain) {
    badge = 'シンクロ共鳴型'
    headline = `同じ「${AXIS_INFO[myMain].name}」のテンポで押せるコンビ`
    scene = `2人のリズムが合いやすく、得意な展開に持ち込んだときの爆発力が大きい。副軸の「${AXIS_INFO[mySub].name}×${AXIS_INFO[pSub].name}」で変化をつけよう。`
  }

  const strength = `${plainName(myKey)}（${AXIS_INFO[myMain].name}）と${plainName(partnerKey)}（${AXIS_INFO[pMain].name}）の組み合わせ。`
  const tip = PAIR_TIP[isSameMain ? myMain : pMain]

  return { badge, headline, strength, scene, tip }
}

export function allTypeEntries(): { key: string; name: string; catch: string }[] {
  return Object.entries(TYPES).map(([key, t]) => ({
    key,
    name: plainName(key),
    catch: t.catch,
  }))
}
