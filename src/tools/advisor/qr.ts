/**
 * 依存ゼロ・完全オフラインの QR コード（ISO/IEC 18004 / Byteモード / 誤り訂正レベルM / Version 1〜6）生成モジュール。
 * 外部QR画像APIを一切使わず、部員配布用A4プリントに端末内SVGで直接描画する。
 */

interface VersionSpec {
  version: number
  size: number
  dataCodewords: number
  ecPerBlock: number
  blocks: number
  alignCenter: number | null
}

// ISO/IEC 18004 Table 9（誤り訂正レベル M / Version 1〜6）
const VERSIONS: VersionSpec[] = [
  { version: 1, size: 21, dataCodewords: 16, ecPerBlock: 10, blocks: 1, alignCenter: null },
  { version: 2, size: 25, dataCodewords: 28, ecPerBlock: 16, blocks: 1, alignCenter: 18 },
  { version: 3, size: 29, dataCodewords: 44, ecPerBlock: 26, blocks: 1, alignCenter: 22 },
  { version: 4, size: 33, dataCodewords: 64, ecPerBlock: 18, blocks: 2, alignCenter: 26 },
  { version: 5, size: 37, dataCodewords: 86, ecPerBlock: 24, blocks: 2, alignCenter: 30 },
  { version: 6, size: 41, dataCodewords: 108, ecPerBlock: 16, blocks: 4, alignCenter: 34 },
]

// GF(256) 演算テーブル（原始多項式 0x11d）
const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)
{
  let x = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x
    GF_LOG[x] = i
    x <<= 1
    if (x & 0x100) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255]
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return GF_EXP[GF_LOG[a] + GF_LOG[b]]
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly: Uint8Array = new Uint8Array([1])
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1)
    const factor = GF_EXP[i]
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], factor)
    }
    poly = next
  }
  return poly
}

function rsComputeEc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount)
  const rem = new Uint8Array(ecCount)
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0]
    rem.copyWithin(0, 1)
    rem[ecCount - 1] = 0
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor)
      }
    }
  }
  return rem
}

/** フォーマット情報 15bit（ECC M = 00、マスク 0..7） */
function formatBitsM(mask: number): number {
  const data = mask & 0b111 // ECC M は上位2bitが 00
  let rem = data << 10
  for (let i = 4; i >= 0; i--) {
    if ((rem >> (i + 10)) & 1) rem ^= 0x537 << i
  }
  return ((data << 10) | rem) ^ 0x5412
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0
    case 1:
      return r % 2 === 0
    case 2:
      return c % 3 === 0
    case 3:
      return (r + c) % 3 === 0
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  }
}

export interface QrMatrix {
  version: number
  size: number
  /** 行優先の1次元配列（true = 黒モジュール） */
  modules: boolean[]
}

/** 文字列を UTF-8 Byteモード（ECC M）で QR マトリクスへ変換する */
export function encodeQr(text: string): QrMatrix {
  const bytes = new TextEncoder().encode(text)
  // Byteモードヘッダは 4bit(モード) + 8bit(長さ) = 12bit → 最大 dataCodewords - 2 バイト
  const spec = VERSIONS.find((v) => bytes.length <= v.dataCodewords - 2)
  if (!spec) {
    throw new Error(`QR payload too long (${bytes.length} bytes; max 106 bytes)`)
  }

  // 1. データコード語列の構築
  const bits: number[] = []
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1)
  }
  pushBits(0b0100, 4) // Byte mode
  pushBits(bytes.length, 8)
  for (const b of bytes) pushBits(b, 8)
  const capBits = spec.dataCodewords * 8
  const term = Math.min(4, capBits - bits.length)
  for (let i = 0; i < term; i++) bits.push(0)
  while (bits.length % 8 !== 0) bits.push(0)

  const dataWords = new Uint8Array(spec.dataCodewords)
  let wi = 0
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j]
    dataWords[wi++] = v
  }
  let padToggle = true
  while (wi < spec.dataCodewords) {
    dataWords[wi++] = padToggle ? 0xec : 0x11
    padToggle = !padToggle
  }

  // 2. RS ブロック分割＆インターリーブ
  const blockDataLen = spec.dataCodewords / spec.blocks
  const dataBlocks: Uint8Array[] = []
  const ecBlocks: Uint8Array[] = []
  for (let b = 0; b < spec.blocks; b++) {
    const slice = dataWords.slice(b * blockDataLen, (b + 1) * blockDataLen)
    dataBlocks.push(slice)
    ecBlocks.push(rsComputeEc(slice, spec.ecPerBlock))
  }
  const codewords: number[] = []
  for (let i = 0; i < blockDataLen; i++) {
    for (let b = 0; b < spec.blocks; b++) codewords.push(dataBlocks[b][i])
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) codewords.push(ecBlocks[b][i])
  }

  // 3. 機能パターン配置
  const n = spec.size
  const grid = new Int8Array(n * n) // -1:未配置, 0:白, 1:黒
  grid.fill(-1)
  const isFunc = new Uint8Array(n * n)

  const setFunc = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= n || c < 0 || c >= n) return
    grid[r * n + c] = dark ? 1 : 0
    isFunc[r * n + c] = 1
  }

  const drawFinder = (r0: number, c0: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
        const dark =
          inOuter &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4))
        setFunc(r0 + dr, c0 + dc, dark)
      }
    }
  }
  drawFinder(0, 0)
  drawFinder(0, n - 7)
  drawFinder(n - 7, 0)

  if (spec.alignCenter !== null) {
    const ac = spec.alignCenter
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1
        setFunc(ac + dr, ac + dc, dark)
      }
    }
  }

  // タイミングパターン
  for (let i = 8; i < n - 8; i++) {
    setFunc(6, i, i % 2 === 0)
    setFunc(i, 6, i % 2 === 0)
  }

  // フォーマット情報領域の予約＋ダークモジュール
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      setFunc(8, i, false)
      setFunc(i, 8, false)
    }
  }
  for (let i = 0; i < 8; i++) {
    setFunc(8, n - 1 - i, false)
    setFunc(n - 1 - i, 8, false)
  }
  setFunc(n - 8, 8, true)

  // 4. ジグザグ配置
  const streamBits: number[] = []
  for (const cw of codewords) {
    for (let b = 7; b >= 0; b--) streamBits.push((cw >> b) & 1)
  }
  let bi = 0
  let upward = true
  for (let col = n - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5
    for (let i = 0; i < n; i++) {
      const row = upward ? n - 1 - i : i
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx
        const idx = row * n + c
        if (isFunc[idx]) continue
        grid[idx] = bi < streamBits.length ? streamBits[bi++] : 0
      }
    }
    upward = !upward
  }

  // 5. マスク 0〜7 評価（ペナルティ最小のマスクを採用）
  const applyFormat = (buf: Int8Array, mask: number) => {
    const fb = formatBitsM(mask)
    const bit = (i: number) => (fb >> i) & 1
    // Copy 1: bit 14 -> bit 0
    const coords1: [number, number][] = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    ]
    for (let i = 0; i < 15; i++) {
      const [r, c] = coords1[i]
      buf[r * n + c] = bit(14 - i)
    }
    // Copy 2: bits 14..8 at bottom-left, bits 7..0 at top-right
    for (let i = 0; i < 7; i++) buf[(n - 1 - i) * n + 8] = bit(14 - i)
    for (let i = 0; i < 8; i++) buf[8 * n + (n - 8 + i)] = bit(7 - i)
  }

  let bestBuf: Int8Array | null = null
  let bestScore = Infinity
  for (let mask = 0; mask < 8; mask++) {
    const candidate = new Int8Array(grid)
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const idx = r * n + c
        if (!isFunc[idx] && maskCondition(mask, r, c)) {
          candidate[idx] ^= 1
        }
      }
    }
    applyFormat(candidate, mask)
    const score = penaltyScore(candidate, n)
    if (score < bestScore) {
      bestScore = score
      bestBuf = candidate
    }
  }

  const finalBuf = bestBuf!
  const modules: boolean[] = new Array(n * n)
  for (let i = 0; i < finalBuf.length; i++) modules[i] = finalBuf[i] === 1
  return { version: spec.version, size: n, modules }
}

function penaltyScore(buf: Int8Array, n: number): number {
  let score = 0
  // Rule 1: 同一色5連続以上
  for (let r = 0; r < n; r++) {
    let run = 1
    for (let c = 1; c < n; c++) {
      if (buf[r * n + c] === buf[r * n + c - 1]) {
        run++
        if (run === 5) score += 3
        else if (run > 5) score += 1
      } else run = 1
    }
  }
  for (let c = 0; c < n; c++) {
    let run = 1
    for (let r = 1; r < n; r++) {
      if (buf[r * n + c] === buf[(r - 1) * n + c]) {
        run++
        if (run === 5) score += 3
        else if (run > 5) score += 1
      } else run = 1
    }
  }
  // Rule 2: 2×2 同色ブロック
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = buf[r * n + c]
      if (v === buf[r * n + c + 1] && v === buf[(r + 1) * n + c] && v === buf[(r + 1) * n + c + 1]) {
        score += 3
      }
    }
  }
  // Rule 4: 黒白比率
  let dark = 0
  for (let i = 0; i < buf.length; i++) if (buf[i] === 1) dark++
  const pct = (dark * 100) / buf.length
  score += Math.floor(Math.abs(pct - 50) / 5) * 10
  return score
}

/** QR マトリクスを単一の SVG path `d` 文字列へ変換（クワイエットゾーン4モジュール込み） */
export function qrToSvgPath(qr: QrMatrix, quietZone = 4): { viewBox: string; d: string } {
  const total = qr.size + quietZone * 2
  const parts: string[] = []
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.modules[r * qr.size + c]) {
        parts.push(`M${c + quietZone},${r + quietZone}h1v1h-1z`)
      }
    }
  }
  return { viewBox: `0 0 ${total} ${total}`, d: parts.join('') }
}
