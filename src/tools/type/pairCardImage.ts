// タイプ診断：ペア2人並んだ相性カード画像（1080×1350 PNG・Canvas完結・LINE/IGストーリー共有用）
import { AXIS_INFO, TYPES } from './data'
import type { Axis } from './data'
import { isTypeKey, plainName } from './logic'
import { analyzePair } from './pairCompat'
import type { PairAnalysis } from './pairCompat'

export interface PairCardContent {
  myName: string
  myAxes: string
  myCatch: string
  partnerName: string
  partnerAxes: string
  partnerCatch: string
  analysis: PairAnalysis
}

/** 2人のタイプキーからカード描画用のデータを組み立てる（不正キーはnullを返す） */
export function buildPairCardContent(myKey: string, partnerKey: string): PairCardContent | null {
  if (!isTypeKey(myKey) || !isTypeKey(partnerKey)) return null
  const [mA, mB] = myKey.split('-') as [Axis, Axis]
  const [pA, pB] = partnerKey.split('-') as [Axis, Axis]
  return {
    myName: plainName(myKey),
    myAxes: `${AXIS_INFO[mA].name} × ${AXIS_INFO[mB].name}`,
    myCatch: TYPES[myKey].catch,
    partnerName: plainName(partnerKey),
    partnerAxes: `${AXIS_INFO[pA].name} × ${AXIS_INFO[pB].name}`,
    partnerCatch: TYPES[partnerKey].catch,
    analysis: analyzePair(myKey, partnerKey),
  }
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

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  const ellipsis = '…'
  let end = text.length
  while (end > 0 && ctx.measureText(text.slice(0, end) + ellipsis).width > maxWidth) {
    end--
  }
  return end > 0 ? text.slice(0, end) + ellipsis : ellipsis
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = []
  let current = ''
  for (const ch of text) {
    if (ctx.measureText(current + ch).width > maxWidth) {
      lines.push(current)
      current = ch
      if (lines.length === maxLines - 1) break
    } else {
      current += ch
    }
  }
  const consumed = lines.join('').length
  const rest = text.slice(consumed)
  if (rest) {
    lines.push(fitText(ctx, rest, maxWidth))
  }
  return lines.slice(0, maxLines)
}

/** 1080×1350（4:5）のペア相性カードPNGを生成する */
export function renderPairCardBlob(myKey: string, partnerKey: string): Promise<Blob | null> {
  return new Promise((resolve) => {
    const content = buildPairCardContent(myKey, partnerKey)
    if (!content) return resolve(null)

    const W = 1080
    const H = 1350
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return resolve(null)

    const font = '"Noto Sans JP", "Hiragino Sans", "Yu Gothic UI", sans-serif'

    // 背景グラデーション
    const bgGrad = ctx.createLinearGradient(0, 0, W, H)
    bgGrad.addColorStop(0, '#0e1a2b')
    bgGrad.addColorStop(1, '#12253d')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, W, H)

    // ヘッダー
    ctx.fillStyle = '#d8f04a'
    ctx.beginPath()
    ctx.arc(72, 76, 12, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.font = `900 30px ${font}`
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText('SOFT TENNIS IQ｜ペア相性カード', 98, 76)

    // バッジ（中央）
    ctx.font = `900 32px ${font}`
    const badgeW = Math.min(W - 120, ctx.measureText(content.analysis.badge).width + 72)
    roundRect(ctx, (W - badgeW) / 2, 146, badgeW, 64, 32)
    ctx.fillStyle = '#d8f04a'
    ctx.fill()
    ctx.fillStyle = '#0e1a2b'
    ctx.textAlign = 'center'
    ctx.fillText(fitText(ctx, content.analysis.badge, badgeW - 32), W / 2, 178)

    // 見出し
    ctx.fillStyle = '#ffffff'
    ctx.font = `900 38px ${font}`
    ctx.fillText(fitText(ctx, content.analysis.headline, W - 112), W / 2, 260)

    // 2人のカード（横並び）
    const cardY = 324
    const cardH = 340
    const gap = 36
    const cardW = (W - 112 - gap) / 2

    const drawPersonCard = (
      x: number,
      roleBadge: string,
      accent: string,
      axes: string,
      name: string,
      catchText: string,
    ) => {
      roundRect(ctx, x, cardY, cardW, cardH, 24)
      ctx.fillStyle = '#172b45'
      ctx.fill()
      ctx.strokeStyle = accent
      ctx.lineWidth = 3
      ctx.stroke()

      // 上部ラベル
      ctx.fillStyle = accent
      ctx.font = `800 22px ${font}`
      ctx.textAlign = 'center'
      ctx.fillText(roleBadge, x + cardW / 2, cardY + 46)

      // 軸
      ctx.fillStyle = '#b8c6d6'
      ctx.font = `700 22px ${font}`
      ctx.fillText(fitText(ctx, axes, cardW - 44), x + cardW / 2, cardY + 94)

      // タイプ名（最大2行）
      ctx.fillStyle = '#ffffff'
      ctx.font = `900 36px ${font}`
      const nameLines = wrapLines(ctx, name, cardW - 44, 2)
      nameLines.forEach((line, idx) => {
        ctx.fillText(line, x + cardW / 2, cardY + 158 + idx * 48)
      })

      // キャッチ（最大2行）
      ctx.fillStyle = '#cbd7e6'
      ctx.font = `600 22px ${font}`
      const catchLines = wrapLines(ctx, catchText, cardW - 44, 2)
      const catchBaseY = nameLines.length > 1 ? cardY + 266 : cardY + 240
      catchLines.forEach((line, idx) => {
        ctx.fillText(line, x + cardW / 2, catchBaseY + idx * 32)
      })
    }

    drawPersonCard(56, 'あなた', '#f4e04d', content.myAxes, content.myName, content.myCatch)
    drawPersonCard(56 + cardW + gap, 'ペア', '#d8f04a', content.partnerAxes, content.partnerName, content.partnerCatch)

    // 中央の「×」バッジ
    ctx.beginPath()
    ctx.arc(W / 2, cardY + cardH / 2, 34, 0, Math.PI * 2)
    ctx.fillStyle = '#0e1a2b'
    ctx.fill()
    ctx.strokeStyle = '#d8f04a'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = '#d8f04a'
    ctx.font = `900 36px ${font}`
    ctx.textAlign = 'center'
    ctx.fillText('×', W / 2, cardY + cardH / 2 + 2)

    // 下部：2人の強み・展開
    const boxX = 56
    const boxW = W - 112
    const sceneY = 708
    const sceneH = 264
    roundRect(ctx, boxX, sceneY, boxW, sceneH, 24)
    ctx.fillStyle = '#15253c'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = '#d8f04a'
    ctx.font = `800 24px ${font}`
    ctx.textAlign = 'left'
    ctx.fillText('このコンビの強み・展開', boxX + 36, sceneY + 48)

    ctx.fillStyle = '#ffffff'
    ctx.font = `700 28px ${font}`
    const sceneLines = wrapLines(ctx, content.analysis.scene, boxW - 72, 4)
    sceneLines.forEach((line, idx) => {
      ctx.fillText(line, boxX + 36, sceneY + 104 + idx * 42)
    })

    // 意識したい1点
    const tipY = 1004
    const tipH = 216
    roundRect(ctx, boxX, tipY, boxW, tipH, 24)
    ctx.fillStyle = 'rgba(216, 240, 74, 0.12)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(216, 240, 74, 0.35)'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = '#f4e04d'
    ctx.font = `800 24px ${font}`
    ctx.fillText('試合で意識したい1点', boxX + 36, tipY + 48)

    ctx.fillStyle = '#ffffff'
    ctx.font = `700 27px ${font}`
    const tipLines = wrapLines(ctx, content.analysis.tip, boxW - 72, 3)
    tipLines.forEach((line, idx) => {
      ctx.fillText(line, boxX + 36, tipY + 102 + idx * 40)
    })

    // フッター
    ctx.fillStyle = '#8fa4bd'
    ctx.font = `700 22px ${font}`
    ctx.textAlign = 'left'
    ctx.fillText('無料30タイプ診断・用具ガイド', 56, H - 54)

    ctx.fillStyle = '#d8f04a'
    ctx.font = `800 24px ${font}`
    ctx.textAlign = 'right'
    ctx.fillText('@softtennis_iq', W - 56, H - 54)

    canvas.toBlob((blob) => resolve(blob), 'image/png')
  })
}
