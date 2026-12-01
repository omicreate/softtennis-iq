import { AXES, AXIS_INFO, TYPES } from './data'
import type { TypeResult } from './logic'
import { matchOf, plainName } from './logic'

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const ch of text) {
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = ch
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

export function renderTypeCardBlob(r: TypeResult): Promise<Blob> {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.reject(new Error('Canvas unavailable'))

  const t = TYPES[r.key]
  const match = matchOf(r.key)

  // 背景（ダークコートトーン）
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#0f1c17')
  bg.addColorStop(1, '#14261f')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // 外枠の1pxライン
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 2
  ctx.strokeRect(48, 48, W - 96, H - 96)

  // ヘッダー
  ctx.fillStyle = '#d4e957'
  ctx.font = '700 26px "Outfit", sans-serif'
  ctx.fillText('SOFT TENNIS IQ  /  TYPE DIAGNOSIS', 88, 122)

  ctx.fillStyle = 'rgba(255,255,255,0.62)'
  ctx.font = '700 28px "Noto Sans JP", sans-serif'
  ctx.fillText('あなたのプレースタイルは…', 88, 186)

  // タイプ名
  ctx.fillStyle = '#ffffff'
  ctx.font = '900 72px "Noto Sans JP", sans-serif'
  const nameLines = wrapText(ctx, plainName(r.key), W - 176)
  let y = 276
  for (const line of nameLines.slice(0, 2)) {
    ctx.fillText(line, 88, y)
    y += 86
  }

  // キャッチ
  ctx.fillStyle = '#d4e957'
  ctx.font = '700 34px "Noto Sans JP", sans-serif'
  for (const line of wrapText(ctx, t.catch, W - 176).slice(0, 2)) {
    ctx.fillText(line, 88, y + 10)
    y += 48
  }

  // あるある
  ctx.fillStyle = 'rgba(255,255,255,0.78)'
  ctx.font = '500 27px "Noto Sans JP", sans-serif'
  y += 24
  for (const line of wrapText(ctx, t.aruaru, W - 176).slice(0, 3)) {
    ctx.fillText(line, 88, y)
    y += 40
  }

  // 6軸レーダーチャート（中央）
  const cx = W / 2
  const cy = 790
  const radius = 205
  const pt = (i: number, ratio: number): [number, number] => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / AXES.length
    return [cx + Math.cos(ang) * radius * ratio, cy + Math.sin(ang) * radius * ratio]
  }

  for (const ring of [0.33, 0.66, 1]) {
    ctx.beginPath()
    AXES.forEach((_, i) => {
      const [px, py] = pt(i, ring)
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    })
    ctx.closePath()
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 2
    ctx.stroke()
  }

  AXES.forEach((_, i) => {
    const [px, py] = pt(i, 1)
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(px, py)
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'
    ctx.stroke()
  })

  // データ面
  ctx.beginPath()
  AXES.forEach((a, i) => {
    const ratio = Math.max(0.12, Math.min(1, r.pct[a] / 100))
    const [px, py] = pt(i, ratio)
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  })
  ctx.closePath()
  ctx.fillStyle = 'rgba(212, 233, 87, 0.24)'
  ctx.fill()
  ctx.strokeStyle = '#d4e957'
  ctx.lineWidth = 5
  ctx.stroke()

  // 軸ラベル＋点数
  ctx.textAlign = 'center'
  AXES.forEach((a, i) => {
    const ratio = Math.max(0.12, Math.min(1, r.pct[a] / 100))
    const [dx, dy] = pt(i, ratio)
    const isTop = a === r.main || a === r.sub
    ctx.beginPath()
    ctx.arc(dx, dy, isTop ? 10 : 6, 0, Math.PI * 2)
    ctx.fillStyle = isTop ? '#d4e957' : '#ffffff'
    ctx.fill()

    const [lx, ly] = pt(i, 1.24)
    ctx.fillStyle = isTop ? '#d4e957' : 'rgba(255,255,255,0.82)'
    ctx.font = isTop ? '900 30px "Noto Sans JP", sans-serif' : '700 26px "Noto Sans JP", sans-serif'
    ctx.fillText(`${AXIS_INFO[a].name} ${r.pct[a]}`, lx, ly + 10)
  })

  // 相性ペアボックス
  ctx.textAlign = 'left'
  ctx.fillStyle = 'rgba(255,255,255,0.06)'
  ctx.fillRect(88, 1085, W - 176, 130)
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'
  ctx.lineWidth = 2
  ctx.strokeRect(88, 1085, W - 176, 130)

  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.font = '700 24px "Noto Sans JP", sans-serif'
  ctx.fillText('相性のいいペア', 120, 1130)

  ctx.fillStyle = '#ffffff'
  ctx.font = '900 36px "Noto Sans JP", sans-serif'
  ctx.fillText(plainName(match), 120, 1185)

  // フッター
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.font = '600 24px "Outfit", sans-serif'
  ctx.fillText('@softtennis_iq  |  ソフトテニス タイプ診断', 88, 1272)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('PNG生成に失敗しました'))
    }, 'image/png')
  })
}

export async function saveTypeCardImage(r: TypeResult): Promise<'shared' | 'downloaded'> {
  const blob = await renderTypeCardBlob(r)
  const fileName = `softtennis-type-${r.key}.png`
  const file = new File([blob], fileName, { type: 'image/png' })
  if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [file] }) && navigator.share) {
    try {
      await navigator.share({
        title: `ソフトテニス タイプ診断：${plainName(r.key)}`,
        files: [file],
      })
      return 'shared'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'shared'
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return 'downloaded'
}
