// 陣形ラボ：1080×1350 作戦カード画像（PNG）生成（Canvas完結・外部依存なし・LINE/IG共有対応）
import {
  COURT_HALF_L,
  DOUBLES_HALF_W,
  RACKET_LENGTH,
  SERVICE_LINE,
  SINGLES_HALF_W,
  zoneGeometry,
} from './geometry'
import type { HoleSummary, ReachTier } from './geometry'
import type { MatchMode, Player, Point } from './types'

const TIER_TEXT: Record<ReachTier, string> = {
  cover: '届きやすい',
  stretch: 'ぎりぎり',
  open: '届きにくい',
}

export interface StrategyCardInput {
  mode: MatchMode
  players: Player[]
  activeIds: string[]
  holes: HoleSummary[]
  premise: string
  junior: boolean
}

export interface StrategySummaryText {
  badge: string
  heading: string
  holeLines: { label: string; metric: string; tier: ReachTier }[]
}

/** 作戦カードに載せる見出しと「今の穴」テキストを整形する（純粋関数・テスト対象） */
export function formatStrategySummary(
  input: Pick<StrategyCardInput, 'mode' | 'holes' | 'premise' | 'junior'>,
): StrategySummaryText {
  const modeLabel = input.mode === 'doubles' ? 'ダブルス' : 'シングルス'
  const badge = input.junior ? `${modeLabel}・ジュニア目安` : `${modeLabel}・一般目安`
  const trimmed = input.premise.trim()
  const heading = trimmed ? `前提：${trimmed}` : '今の陣形と守備の穴'
  const holeLines = input.holes.slice(0, 2).map((h) => ({
    label: input.holes.length > 1 ? `${h.shooterLabel} → ${h.opponentLabel}の${h.courseLabel}` : `${h.opponentLabel}の${h.courseLabel}`,
    metric: `${(h.distance / RACKET_LENGTH).toFixed(1)}本・${TIER_TEXT[h.tier]}`,
    tier: h.tier,
  }))
  return { badge, heading, holeLines }
}

/** 指定幅に収まるように末尾を「…」で省略する */
function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  const ellipsis = '…'
  let end = text.length
  while (end > 0 && ctx.measureText(text.slice(0, end) + ellipsis).width > maxWidth) {
    end--
  }
  return end > 0 ? text.slice(0, end) + ellipsis : ellipsis
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** 1080×1350（4:5）の作戦カードPNGを生成する */
export function renderStrategyCardBlob(input: StrategyCardInput): Promise<Blob | null> {
  return new Promise((resolve) => {
    const W = 1080
    const H = 1350
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return resolve(null)

    const font = '"Noto Sans JP", "Hiragino Sans", "Yu Gothic UI", sans-serif'
    const summary = formatStrategySummary(input)

    // 背景
    ctx.fillStyle = '#0e1a2b'
    ctx.fillRect(0, 0, W, H)

    // ヘッダー帯
    ctx.fillStyle = '#d8f04a'
    ctx.beginPath()
    ctx.arc(62, 62, 12, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.font = `900 32px ${font}`
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.fillText('ソフトテニスIQ｜陣形ラボ', 88, 62)

    // モードバッジ
    ctx.font = `700 22px ${font}`
    const badgeW = ctx.measureText(summary.badge).width + 36
    roundRect(ctx, W - 48 - badgeW, 38, badgeW, 48, 24)
    ctx.fillStyle = '#1b2f4b'
    ctx.fill()
    ctx.strokeStyle = 'rgba(216, 240, 74, 0.45)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#d8f04a'
    ctx.textAlign = 'center'
    ctx.fillText(summary.badge, W - 48 - badgeW / 2, 62)

    // コート描画領域（中央）
    const boxX = 48
    const boxY = 114
    const boxW = W - 96
    const boxH = 880
    roundRect(ctx, boxX, boxY, boxW, boxH, 24)
    ctx.fillStyle = '#112238'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.lineWidth = 2
    ctx.stroke()

    // 選手全員が収まる最小の表示範囲を求め、コートを大きく見やすく描画する
    const maxPlayerX = Math.max(0, ...input.players.map((p) => Math.abs(p.x)))
    const maxPlayerY = Math.max(0, ...input.players.map((p) => Math.abs(p.y)))
    const extentX = Math.max(DOUBLES_HALF_W + 2.0, maxPlayerX + 1.4)
    const extentY = Math.max(COURT_HALF_L + 2.6, maxPlayerY + 1.6)
    const scale = Math.min((boxW - 40) / (extentX * 2), (boxH - 40) / (extentY * 2))
    const cx = boxX + boxW / 2
    const cy = boxY + boxH / 2
    const toPx = (p: Point) => ({ x: cx + p.x * scale, y: cy - p.y * scale })

    // コート面
    const courtTL = toPx({ x: -DOUBLES_HALF_W, y: COURT_HALF_L })
    const courtBR = toPx({ x: DOUBLES_HALF_W, y: -COURT_HALF_L })
    ctx.fillStyle = '#2a7656'
    ctx.fillRect(courtTL.x, courtTL.y, courtBR.x - courtTL.x, courtBR.y - courtTL.y)

    // セオリーゾーン（選択中選手）
    const actives = input.activeIds
      .map((id) => input.players.find((p) => p.id === id))
      .filter((p): p is Player => !!p)

    ctx.save()
    roundRect(ctx, boxX + 2, boxY + 2, boxW - 4, boxH - 4, 22)
    ctx.clip()

    for (const shooter of actives) {
      const z = zoneGeometry(shooter, input.mode)
      ctx.beginPath()
      z.theoryFill.forEach((pt, idx) => {
        const px = toPx(pt)
        if (idx === 0) ctx.moveTo(px.x, px.y)
        else ctx.lineTo(px.x, px.y)
      })
      ctx.closePath()
      ctx.fillStyle = 'rgba(216, 240, 74, 0.16)'
      ctx.fill()

      const cPx = toPx(z.contact)
      const lPx = toPx(z.extended.left)
      const rPx = toPx(z.extended.right)
      const mPx = toPx(z.extended.center)

      ctx.strokeStyle = '#d8f04a'
      ctx.lineWidth = 3.5
      ctx.setLineDash([])
      ctx.beginPath()
      ctx.moveTo(cPx.x, cPx.y)
      ctx.lineTo(lPx.x, lPx.y)
      ctx.moveTo(cPx.x, cPx.y)
      ctx.lineTo(rPx.x, rPx.y)
      ctx.stroke()

      ctx.strokeStyle = 'rgba(216, 240, 74, 0.55)'
      ctx.lineWidth = 2
      ctx.setLineDash([10, 8])
      ctx.beginPath()
      ctx.moveTo(cPx.x, cPx.y)
      ctx.lineTo(mPx.x, mPx.y)
      ctx.stroke()
      ctx.setLineDash([])
    }

    // コート白線
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 3
    ctx.strokeRect(courtTL.x, courtTL.y, courtBR.x - courtTL.x, courtBR.y - courtTL.y)

    const sLTop = toPx({ x: -SINGLES_HALF_W, y: COURT_HALF_L })
    const sLBot = toPx({ x: -SINGLES_HALF_W, y: -COURT_HALF_L })
    const sRTop = toPx({ x: SINGLES_HALF_W, y: COURT_HALF_L })
    const sRBot = toPx({ x: SINGLES_HALF_W, y: -COURT_HALF_L })
    ctx.beginPath()
    ctx.moveTo(sLTop.x, sLTop.y)
    ctx.lineTo(sLBot.x, sLBot.y)
    ctx.moveTo(sRTop.x, sRTop.y)
    ctx.lineTo(sRBot.x, sRBot.y)

    const svTopL = toPx({ x: -SINGLES_HALF_W, y: SERVICE_LINE })
    const svTopR = toPx({ x: SINGLES_HALF_W, y: SERVICE_LINE })
    const svBotL = toPx({ x: -SINGLES_HALF_W, y: -SERVICE_LINE })
    const svBotR = toPx({ x: SINGLES_HALF_W, y: -SERVICE_LINE })
    const svMidT = toPx({ x: 0, y: SERVICE_LINE })
    const svMidB = toPx({ x: 0, y: -SERVICE_LINE })
    ctx.moveTo(svTopL.x, svTopL.y)
    ctx.lineTo(svTopR.x, svTopR.y)
    ctx.moveTo(svBotL.x, svBotL.y)
    ctx.lineTo(svBotR.x, svBotR.y)
    ctx.moveTo(svMidT.x, svMidT.y)
    ctx.lineTo(svMidB.x, svMidB.y)
    ctx.stroke()

    // ネット
    const netL = toPx({ x: -DOUBLES_HALF_W - 0.8, y: 0 })
    const netR = toPx({ x: DOUBLES_HALF_W + 0.8, y: 0 })
    ctx.strokeStyle = '#0e1a2b'
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(netL.x, netL.y)
    ctx.lineTo(netR.x, netR.y)
    ctx.stroke()
    ctx.strokeStyle = '#b8c6d6'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(netL.x, netL.y)
    ctx.lineTo(netR.x, netR.y)
    ctx.stroke()

    // 選手マーカー
    for (const p of input.players) {
      const pos = toPx(p)
      const isActive = input.activeIds.includes(p.id)
      const r = 26

      if (isActive) {
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, r + 9, 0, Math.PI * 2)
        ctx.strokeStyle = '#d8f04a'
        ctx.lineWidth = 4
        ctx.stroke()
      }

      if (p.team === 'A') {
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2)
        ctx.fillStyle = '#f4e04d'
        ctx.fill()
        ctx.strokeStyle = '#0e1a2b'
        ctx.lineWidth = 3
        ctx.stroke()
      } else {
        roundRect(ctx, pos.x - r, pos.y - r, r * 2, r * 2, 8)
        ctx.fillStyle = '#ffffff'
        ctx.fill()
        ctx.strokeStyle = '#0e1a2b'
        ctx.lineWidth = 3
        ctx.stroke()
      }

      ctx.fillStyle = '#0e1a2b'
      ctx.font = `900 17px ${font}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const shortLabel = p.label.replace(/^[AB]/, '') || p.label
      ctx.fillText(fitText(ctx, shortLabel, r * 1.75), pos.x, pos.y + 1)
    }

    ctx.restore()

    // 下部：作戦サマリーパネル
    const panelY = 1020
    const panelH = 236
    const panelRight = W - 82
    roundRect(ctx, 48, panelY, W - 96, panelH, 20)
    ctx.fillStyle = '#15253c'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.lineWidth = 2
    ctx.stroke()

    // 左アクセントバー
    roundRect(ctx, 48, panelY, 10, panelH, 5)
    ctx.fillStyle = '#d8f04a'
    ctx.fill()

    // 見出し（前提メモ：パネル幅内に確実に収める）
    ctx.fillStyle = '#ffffff'
    ctx.font = `900 28px ${font}`
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(fitText(ctx, summary.heading, panelRight - 82), 82, panelY + 52)

    // 守備の穴データ（左ラベルと右数値が絶対に重ならない幅制御）
    if (summary.holeLines.length === 0) {
      ctx.fillStyle = '#b8c6d6'
      ctx.font = `600 23px ${font}`
      ctx.fillText(
        fitText(ctx, '選手をタップすると、打点からのセオリー線と相手の守備の穴が出ます。', panelRight - 82),
        82,
        panelY + 124,
      )
    } else {
      summary.holeLines.forEach((line, idx) => {
        const y = panelY + 118 + idx * 54
        const tierColor = line.tier === 'open' ? '#ff7a6b' : line.tier === 'stretch' ? '#f4e04d' : '#b8c6d6'

        ctx.font = `900 25px ${font}`
        const metricW = ctx.measureText(line.metric).width
        const labelMaxW = Math.max(160, panelRight - 82 - metricW - 24)

        ctx.fillStyle = '#b8c6d6'
        ctx.font = `700 24px ${font}`
        ctx.textAlign = 'left'
        ctx.fillText(fitText(ctx, `今の穴：${line.label}`, labelMaxW), 82, y)

        ctx.fillStyle = tierColor
        ctx.font = `900 25px ${font}`
        ctx.textAlign = 'right'
        ctx.fillText(line.metric, panelRight, y)
      })
    }

    // フッター
    ctx.fillStyle = '#8fa4bd'
    ctx.font = `700 22px ${font}`
    ctx.textAlign = 'left'
    ctx.fillText('黄丸＝自チーム（A・手前）　白四角＝相手（B・奥）', 52, H - 46)

    ctx.fillStyle = '#d8f04a'
    ctx.font = `800 22px ${font}`
    ctx.textAlign = 'right'
    ctx.fillText('@softtennis_iq', W - 52, H - 46)

    canvas.toBlob((blob) => resolve(blob), 'image/png')
  })
}
