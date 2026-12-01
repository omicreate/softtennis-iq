// 未経験顧問・地域指導者サポート：球出し不要の練習メニュー編成・安全ルール・新入生用具案内
// 4層AIブレイン Layer 1〜4 の基準値（ラケット長基準・WBGT31ヒートルール・入門90inch²基準）と完全同期

import type { ToolId } from '../../shell/tools'

export type AdvisorSection = 'plan' | 'guide' | 'letter'
export type AdvisorThemeId =
  | 'starter'
  | 'front'
  | 'back'
  | 'serve_receive'
  | 'match'
  | 'rain_short'

export interface AdvisorTheme {
  id: AdvisorThemeId
  label: string
  summary: string
  drillFocus: string
  advisorWatchPoint: string
  linkedTool: ToolId
  linkedToolLabel: string
}

export const COURT_OPTIONS = [
  { value: 1, label: '1面' },
  { value: 2, label: '2面' },
  { value: 3, label: '3面以上' },
] as const

export const PLAYER_OPTIONS = [
  { value: 8, label: '〜8人' },
  { value: 14, label: '9〜16人' },
  { value: 20, label: '17〜24人' },
  { value: 28, label: '25人以上' },
] as const

export const MINUTE_OPTIONS = [
  { value: 60, label: '60分' },
  { value: 90, label: '90分' },
  { value: 120, label: '120分' },
] as const

export const ADVISOR_THEMES: AdvisorTheme[] = [
  {
    id: 'starter',
    label: '新入生・基本づくり',
    summary: '握り方・ワンバウンド捕球・短い距離のラリーで軟式球の感覚を掴む',
    drillFocus:
      'フルコートでいきなり強打させず、サービスライン内でのワンバウンド手投げ捕球→短い距離のつなぎ乱打から始める。球出しは生徒同士の下手投げで安全に回る。',
    advisorWatchPoint:
      'フォームを細かく直さず、「ボールが2回弾む（ツーバウンズ）前に足が動いているか」の1点を見つけてほめる。',
    linkedTool: 'drill',
    linkedToolLabel: 'ルールドリルで点数とコート名を覚える',
  },
  {
    id: 'front',
    label: '前衛・ネットプレー',
    summary: 'ネットからラケット約1.75本分の基準位置と、ローボレー・ポーチの一歩目を固める',
    drillFocus:
      '顧問がラケットで球出しできなくても問題なし。生徒の下手投げで正面ボレー→逆足スプリットステップ→斜め前へ出て決めるポーチ練習を4球交代で回す。',
    advisorWatchPoint:
      '「ネットからラケット約2本分以内に立てているか」「相手が打つ瞬間に足が止まっているか」の2点だけ確認する。',
    linkedTool: 'jinkei',
    linkedToolLabel: '陣形ラボで前衛の基準位置を見せる',
  },
  {
    id: 'back',
    label: '後衛・ラリーとロブ配球',
    summary: '正クロス・逆クロスの深さ安定と、相手前衛の頭を越すロブの使い分けを身につける',
    drillFocus:
      'ベースライン後方ラケット1本分を基準に、正クロス乱打10本連続→中ロブと深いロブを交互にカゴ付近へ落とすターゲット練習を行う。',
    advisorWatchPoint:
      'アウトのミスを叱らず、「サービスラインより深く返せた本数」を数えて自信をつけさせる。',
    linkedTool: 'jinkei',
    linkedToolLabel: '陣形ラボで正クロス・逆クロスを確認する',
  },
  {
    id: 'serve_receive',
    label: 'サーブ・レシーブ徹底',
    summary: 'ダブルフォールトを減らし、セカンドレシーブから優位な形を作る',
    drillFocus:
      '試合の失点の半分近くはサービスとレシーブで決まる。本番と同じ2本交代で1st確率を数えるサーブ練習→レシーブから3球目までの短い形式練習を行う。',
    advisorWatchPoint:
      '「正審のコール確認→ベースラインを踏まない（フットフォールト防止）→セカンドは確実にコースへ入れる」を徹底する。',
    linkedTool: 'note',
    linkedToolLabel: '試合ノートでサーブ確率・失点理由を残す',
  },
  {
    id: 'match',
    label: '大会前ゲーム・審判実践',
    summary: '5ゲーム・7ゲームマッチと正審・副審・スコアシート記入を本番通りに回す',
    drillFocus:
      '待機ペアが正審・副審に入り、もう1組が試合ノートで得点・ミス内訳を記録する。チェンジサイズ（奇数ゲーム終了時）やコイントス手順も確認する。',
    advisorWatchPoint:
      'ベンチでは打ち方を直さず、「今どの形で点を取り、どこで失点しているか」を試合ノートの数字で生徒自身に気づかせる。',
    linkedTool: 'note',
    linkedToolLabel: '試合ノートを開いて部内戦を記録する',
  },
  {
    id: 'rain_short',
    label: '雨天・狭い場所・短時間',
    summary: 'コートが使えない日でも翌日の勝率に直結する判断・ルール・面感覚を養う',
    drillFocus:
      '①ラケット面でのボールリフティングで面の角度確認 → ②陣形ラボを使ったペア作戦会議 → ③局面クイズ・ルールドリル10問チーム対決。',
    advisorWatchPoint:
      '走り込みや筋トレだけに偏らせず、「ペアで『このカウントならどこへ打つか』を言葉でそろえる時間」を15分つくる。',
    linkedTool: 'quiz',
    linkedToolLabel: '局面クイズで0.5秒の戦術判断を練習する',
  },
]

export interface PlanBlock {
  order: number
  title: string
  minutes: number
  detail: string
}

export interface AdvisorPlanResult {
  courts: number
  players: number
  minutes: number
  theme: AdvisorTheme
  playersPerCourt: number
  rotationRule: string
  blocks: PlanBlock[]
}

export function buildAdvisorPlan(
  courts: number,
  players: number,
  minutes: number,
  themeId: AdvisorThemeId,
): AdvisorPlanResult {
  const theme = ADVISOR_THEMES.find((t) => t.id === themeId) ?? ADVISOR_THEMES[0]
  const safeCourts = Math.max(1, courts)
  const playersPerCourt = Math.max(2, Math.ceil(players / safeCourts))
  const highDensity = playersPerCourt >= 9

  const warmupMin = minutes <= 60 ? 10 : 15
  const reviewMin = 10
  const coreMin = Math.max(20, Math.round((minutes - warmupMin - reviewMin) * 0.55))
  const gameMin = Math.max(15, minutes - warmupMin - reviewMin - coreMin)

  const rotationRule =
    theme.id === 'rain_short'
      ? `4人1組（計${Math.max(1, Math.ceil(players / 4))}班）をつくり、ペア単位で15分ごとに種目をローテーションする`
      : highDensity
        ? `1面あたり約${playersPerCourt}人のため、コート内4〜6人（4球または90秒交代）＋コート外を「球拾い・手投げ球出し・審判/記録」の3班に分けて待機列をなくす`
        : `1面あたり約${playersPerCourt}人のため、実戦と同じペア単位（4人/面）でテンポよく回し、空きペアが球出しと正審・副審を担当する`

  return {
    courts: safeCourts,
    players,
    minutes,
    theme,
    playersPerCourt,
    rotationRule,
    blocks: [
      {
        order: 1,
        title: '準備・空気圧と安全確認・ショート乱打',
        minutes: warmupMin,
        detail:
          '軟式ゴムボールの空気圧を確認（へこみ過ぎは肘や手首の負担増）。夏場は暑さ指数（WBGT 31以上でヒートルール対象・原則警戒）を確認してからサービスライン内で短い乱打を行う。',
      },
      {
        order: 2,
        title: `重点メニュー：${theme.label}`,
        minutes: coreMin,
        detail: theme.drillFocus,
      },
      {
        order: 3,
        title: '条件付きゲーム・実戦確認',
        minutes: gameMin,
        detail:
          theme.id === 'rain_short'
            ? '班ごとに「局面クイズ」「ルールドリル」を解き、陣形ラボで次の試合の基本配置をペアで決める。'
            : '正審・副審をつけて1〜3ゲーム回し。待機ペアは「試合ノート」で得点・ミスを記録し、やりっぱなしを防ぐ。',
      },
      {
        order: 4,
        title: 'ペア1分振り返り・コート整備',
        minutes: reviewMin,
        detail: '「今日よかった1本」と「次回試す立ち位置」をペアで1つずつ言葉にして終える。',
      },
    ],
  }
}

export function formatAdvisorPlanText(plan: AdvisorPlanResult): string {
  const lines = [
    `【ソフトテニス部 練習メニュー（${plan.minutes}分）】`,
    `条件：コート${plan.courts}面 / 約${plan.players}人 / テーマ「${plan.theme.label}」`,
    `回し方：${plan.rotationRule}`,
    '',
    ...plan.blocks.map(
      (b) => `${b.order}. ${b.title}（${b.minutes}分）\n   ${b.detail}`,
    ),
    '',
    `■ 今日の声かけポイント：${plan.theme.advisorWatchPoint}`,
    'https://omicreate.github.io/softtennis-iq/?src=advisor_share#/advisor',
  ]
  return lines.join('\n')
}

export const DIFFERENCE_FROM_HARD_TENNIS = [
  {
    title: 'ボールの空気圧を毎週調整する競技',
    body: '縫い目のない中空ゴムボールを使うため、気温や使用で空気が抜けます。専用ポンプ（ヘソ針）での空気圧点検が生徒の安全と上達の第一歩です。',
  },
  {
    title: '低い打球とローボレーの基本',
    body: '軟式球はバウンド後に低く滑りやすいため、地面と平行に近い握り（ウエスタン系）が多く使われます。ネット際の足元の球は「ローボレー」と呼び、膝を曲げてラケットヘッドを下げずに運ぶのが基本です。',
  },
  {
    title: 'サービスは2本交代・ライト／レフト呼称',
    body: '通常ゲームではペアが2ポイントずつサービスを交代します。サービスコートはレシーバーから見て右側を「ライトサービスコート」、左側を「レフトサービスコート」と呼びます。',
  },
  {
    title: '2026年度の主なルール・運用変更点',
    body: '①試合前の先取権決定に「コイントス」が順次導入（地域大会は大会要項を確認） ②2026年下期新製品からラケットの公認マーク貼付が順次廃止 ③ヒートルール（競技規則 第46条）は暑さ指数 WBGT 31以上が原則基準です。',
  },
] as const

export const NEW_MEMBER_GEAR_LETTER = `【ソフトテニス部 新入部員の用具選びのご案内】

これからラケット・ガット・シューズを準備されるご家庭向けの目安です。

1. ラケット（必ず「ソフトテニス用」をご確認下さい）
・最初はポジション（前衛・後衛）が固まっていなくても使える「オールラウンド（前後衛兼用）モデル」が安心です。
・面の大きさは「90〜95平方インチ以上」、重さは「軽量クラス（約215〜230g前後）」、グリップは「細め」が扱いやすい基準です。
※サイズ記号や並び順はメーカーごとに異なります（例：ヨネックスなら UXL0・UL0、ミズノなら 00X・0U など）。必ず店頭で実際に握ってご確認ください。
※硬式テニス用や、面が小さい上級者向け（85平方インチ等）は避けてください。

2. ガット（ストリング）と張りの強さ
・最初は打感が柔らかく切れにくい「ナイロン系」を、やや柔らかめ（22〜25ポンド程度）で張るのが手首・肘に優しく上達しやすいです。
・硬いポリエステル系ガットは、スイングが固まるまでは避けることをおすすめします。

3. シューズ
・普段行くコートの表面（砂入り人工芝＝オムニ・クレー用／オールコート用）に合うソフトテニス・テニス用シューズをお選びください。

※プレースタイルが決まってきたら、無料Webアプリ「ソフトテニスIQ」のタイプ診断からも合うスペックを確認できます。
https://omicreate.github.io/softtennis-iq/?src=advisor_letter#/type`
