import { describe, expect, it } from 'vitest'
import { encodeQr, qrToSvgPath } from './qr'

describe('offline QR encoder (ISO/IEC 18004 ECC M)', () => {
  it('encodes Advisor handout URLs into valid Version 5 QR matrices', () => {
    const typeQr = encodeQr('https://omicreate.github.io/softtennis-iq/?src=advisor_qr#/type')
    const drillQr = encodeQr('https://omicreate.github.io/softtennis-iq/?src=advisor_qr#/drill')
    expect(typeQr.version).toBe(5)
    expect(typeQr.size).toBe(37)
    expect(typeQr.modules).toHaveLength(37 * 37)
    expect(drillQr.version).toBe(5)
    expect(drillQr.size).toBe(37)

    // 3隅のファインダーパターン（7×7）外枠＆中心3×3が黒であること
    const at = (qr: typeof typeQr, r: number, c: number) => qr.modules[r * qr.size + c]
    for (const [r0, c0] of [
      [0, 0],
      [0, typeQr.size - 7],
      [typeQr.size - 7, 0],
    ]) {
      expect(at(typeQr, r0, c0)).toBe(true)
      expect(at(typeQr, r0 + 3, c0 + 3)).toBe(true)
      expect(at(typeQr, r0 + 1, c0 + 1)).toBe(false)
    }
    // 固定ダークモジュール (4*V + 9, 8) = (29, 8)
    expect(at(typeQr, 29, 8)).toBe(true)
  })

  it('produces valid SVG path with 4-module quiet zone', () => {
    const qr = encodeQr('https://omicreate.github.io/softtennis-iq/')
    const svg = qrToSvgPath(qr)
    expect(svg.viewBox).toBe(`0 0 ${qr.size + 8} ${qr.size + 8}`)
    expect(svg.d.startsWith('M4,4h1v1h-1z')).toBe(true)
  })

  it('throws cleanly when payload exceeds Version 6 capacity', () => {
    expect(() => encodeQr('a'.repeat(120))).toThrow(/too long/i)
  })
})
