// ルールドリル：審判スキルランク判定＆結果カード画像（1080×1350 PNG・Canvas完結）

export interface DrillRank {
  rank: 'S' | 'A' | 'B' | 'C'
  title: string
  sub: string
  color: string
  pct: number
}

export interface DrillCardInput {
  label: string
  score: number
  total: number
  results: boolean[]
}

/** 正答数と問題数から審判スキルランクを返す */
export function drillRankOf(score: number, total: number): DrillRank {
  if (total <= 0) {
    return {
      rank: 'C',
      title: '基礎チェック中',
      sub: 'よく出るルールから順番に押さえよう！',
      color: '#93c5fd',
      pct: 0,
    }
  }
  const safeScore = Math.max(0, Math.min(score, total))
  const pct = Math.round((safeScore / total) * 100)
  if (safeScore === total) {
    return {
      rank: 'S',
      title: '審判マスター',
      sub: '正審・副審も安心のパーフェクト！',
      color: '#d8f04a',
      pct,
    }
  }
  if (pct >= 80) {
    return {
      rank: 'A',
      title: '安心の正審レベル',
      sub: 'あと少しで満点。試合の判定も自信を持って！',
      color: '#4ade80',
      pct,
    }
  }
  if (pct >= 60) {
    return {
      rank: 'B',
      title: 'あともう一歩',
      sub: 'まちがえた問題を見直せば一気に伸びる！',
      color: '#f4e04d',
      pct,
    }
  }
  return {
    rank: 'C',
    title: '基礎チェック中',
    sub: 'よく出るルールから順番に押さえよう！',
    color: '#93c5fd',
    pct,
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

/** 1080×1350（4:5）のルールドリル結果カードPNGを生成する */
export async function renderDrillCardBlob(input: DrillCardInput): Promise<Blob | null> {
  if (input.total <= 0) return null
  try {
    await document.fonts?.ready
  } catch {
    // フォント待機非対応環境ではそのまま描画
  }
  return new Promise((resolve) => {

    const W = 1080
    const H = 1350
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return resolve(null)

    const info = drillRankOf(input.score, input.total)
    const font = '"Noto Sans JP", "Hiragino Sans", "Yu Gothic UI", sans-serif'

    // ナイター背景グラデーション
    const bg = ctx.createLinearGradient(0, 0, W, H)
    bg.addColorStop(0, '#0a1626')
    bg.addColorStop(0.55, '#122640')
    bg.addColorStop(1, '#0c1b2e')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // 装飾コートライン（薄く）
    ctx.strokeStyle = 'rgba(216, 240, 74, 0.08)'
    ctx.lineWidth = 3
    roundRect(ctx, 52, 52, W - 104, H - 104, 36)
    ctx.stroke()

    // 上部アクセントバー
    ctx.fillStyle = info.color
    roundRect(ctx, 96, 98, 120, 8, 4)
    ctx.fill()

    // ヘッダーラベル
    ctx.fillStyle = '#9db4cc'
    ctx.font = `800 30px ${font}`
    ctx.fillText('SOFT TENNIS RULE DRILL', 96, 162)

    ctx.fillStyle = '#ffffff'
    ctx.font = `900 44px ${font}`
    ctx.fillText(fitText(ctx, `${input.label} 完了`, W - 192), 96, 226)

    // メインランクカード
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'
    roundRect(ctx, 96, 280, W - 192, 460, 32)
    ctx.fill()
    ctx.strokeStyle = `${info.color}66`
    ctx.lineWidth = 3
    ctx.stroke()

    // ランクピル
    ctx.fillStyle = info.color
    roundRect(ctx, W / 2 - 140, 324, 280, 64, 32)
    ctx.fill()
    ctx.fillStyle = '#0a1626'
    ctx.font = `900 34px ${font}`
    ctx.textAlign = 'center'
    ctx.fillText(`RANK ${info.rank}`, W / 2, 368)

    // 称号
    ctx.fillStyle = '#ffffff'
    ctx.font = `900 66px ${font}`
    ctx.fillText(fitText(ctx, info.title, W - 260), W / 2, 476)

    // スコア＆正答率
    ctx.fillStyle = info.color
    ctx.font = `900 132px ${font}`
    ctx.fillText(`${input.score} / ${input.total}`, W / 2, 624)

    ctx.fillStyle = '#c9d8e8'
    ctx.font = `800 36px ${font}`
    ctx.fillText(`正答率 ${info.pct}%`, W / 2, 694)

    // ◯×結果ドット（最大10個を横並び）
    const dots = input.results.slice(0, 10)
    const dotCount = dots.length
    if (dotCount > 0) {
      const gap = 22
      const r = 24
      const totalW = dotCount * r * 2 + (dotCount - 1) * gap
      const startX = (W - totalW) / 2 + r
      const dotY = 836
      dots.forEach((ok, idx) => {
        const cx = startX + idx * (r * 2 + gap)
        ctx.beginPath()
        ctx.arc(cx, dotY, r, 0, Math.PI * 2)
        ctx.fillStyle = ok ? '#d8f04a' : '#ff7a6b'
        ctx.fill()

        ctx.strokeStyle = '#0a1626'
        ctx.lineWidth = 5
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        if (ok) {
          ctx.beginPath()
          ctx.moveTo(cx - 10, dotY + 1)
          ctx.lineTo(cx - 3, dotY + 9)
          ctx.lineTo(cx + 11, dotY - 8)
          ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.moveTo(cx - 8, dotY - 8)
          ctx.lineTo(cx + 8, dotY + 8)
          ctx.moveTo(cx + 8, dotY - 8)
          ctx.lineTo(cx - 8, dotY + 8)
          ctx.stroke()
        }
      })
    }

    // ひとことメッセージ
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'
    roundRect(ctx, 96, 920, W - 192, 168, 24)
    ctx.fill()
    ctx.fillStyle = '#e5eef7'
    ctx.font = `700 34px ${font}`
    ctx.fillText(fitText(ctx, info.sub, W - 260), W / 2, 1018)

    // フッター
    ctx.textAlign = 'left'
    ctx.fillStyle = '#d8f04a'
    ctx.font = `900 32px ${font}`
    ctx.fillText('ソフトテニスIQ｜無料ルールドリル', 96, 1208)

    ctx.fillStyle = '#8fa4bd'
    ctx.font = `700 26px ${font}`
    ctx.fillText('omicreate.github.io/softtennis-iq', 96, 1252)

    canvas.toBlob((blob) => resolve(blob), 'image/png')
  })
}
