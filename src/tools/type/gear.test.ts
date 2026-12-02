import { describe, expect, it } from 'vitest'
import { AXES, TYPES } from './data'
import { STYLE_INSIGHTS } from './insights'
import {
  GEAR_CATALOG,
  ROLE_OPTIONS,
  TYPE_30_GEAR_MAP,
  VALID_POSITION_FILTERS,
  buildLineShareUrl,
  buildParentConsultationText,
  buildSingleGearMemoText,
  findGearById,
  gearDb,
  gearPageHref,
  getMakerSizeSystem,
  resolveGearUrl,
  resolveMatchedStyle,
  resolvePlaystyleForType,
} from './gear'

describe('タイプ診断 × 用具適合レコメンド＆アプリ内商品紹介', () => {
  it('30タイプすべてが全8ポジション・陣形で7つのプレースタイルのいずれかに決定論で対応し、全7スタイルへ到達できる', () => {
    const reached = new Set<string>()
    for (const a of AXES) {
      for (const b of AXES) {
        if (a === b) continue
        const key = `${a}-${b}`
        expect(key in TYPES).toBe(true)
        expect(key in TYPE_30_GEAR_MAP).toBe(true)
        for (const pos of VALID_POSITION_FILTERS) {
          const style = resolvePlaystyleForType(key, pos)
          expect(style.recommended_strings.length).toBeGreaterThanOrEqual(3)
          reached.add(style.style_id)
        }
      }
    }
    expect(reached.size).toBe(7)
    // 実戦陣形・ポジション別の整合確認
    expect(resolvePlaystyleForType('mae-yomi', 'auto').style_id).toBe('front_attack_poach')
    expect(resolvePlaystyleForType('mae-pea', 'auto').style_id).toBe('front_solid_block')
    expect(resolvePlaystyleForType('kou-yomi', 'ダブル前衛').style_id).toBe('front_attack_poach')
    expect(resolvePlaystyleForType('neba-yomi', 'ダブル後衛').style_id).toBe('back_tenacious_lob')
    expect(resolvePlaystyleForType('yomi-pea', 'オールラウンド').style_id).toBe('front_allround')
    expect(resolvePlaystyleForType('kou-neba', 'シングラー').style_id).toBe('back_power_drive')
    expect(ROLE_OPTIONS.length).toBe(VALID_POSITION_FILTERS.length)
  })

  it('メーカーごとのサイズ表記（ヨネックス・ミズノ）の違いが定義されている', () => {
    expect(gearDb.maker_size_systems.length).toBe(2)
    const yonex = getMakerSizeSystem('YONEX')
    const mizuno = getMakerSizeSystem('MIZUNO')
    expect(yonex?.order_rule).toContain('【重さ】＋【グリップ太さ】')
    expect(mizuno?.order_rule).toContain('【グリップ太さ】＋【重さ】')
    expect(mizuno?.shop_tip).toContain('0U')
  })

  it('掲載全アイテムがアプリ内商品紹介ページで引け、PDFやアフィリエイトリンクを含まない', () => {
    expect(GEAR_CATALOG.length).toBeGreaterThanOrEqual(15)
    expect(gearDb.config.affiliate_enabled).toBe(false)

    for (const entry of GEAR_CATALOG) {
      expect(findGearById(entry.gear_id)?.gear_id).toBe(entry.gear_id)
      const firstCode = entry.item.model_code.split('/')[0].trim()
      expect(findGearById(firstCode)?.gear_id).toBe(entry.gear_id)
      expect(gearPageHref(entry.gear_id, 'yomi-mae')).toBe(`#/gear/${entry.gear_id}/yomi-mae`)

      const resolved = resolveGearUrl(entry.item)
      expect(resolved.isAffiliate).toBe(false)
      expect(resolved.url).not.toMatch(/\.pdf(\?|$)|rakuten|amazon|amzn/i)

      if (entry.kind === 'string') {
        expect(entry.item.gauge).toBeTruthy()
      }

      const singleMemo = buildSingleGearMemoText(entry, 'junior_standard', 'yomi-mae')
      expect(singleMemo).toContain(entry.item.model_name)
      expect(singleMemo).toContain(`#/gear/${entry.gear_id}/yomi-mae`)
    }

    // 同じ用具でも遷移元のタイプ・スタイルに応じてテンション目安が一致する（#5 回帰防止）
    const gb80g = findGearById('GEAR-0054')!
    expect(resolveMatchedStyle(gb80g, 'kou-neba')?.style_id).toBe('back_power_drive')
    expect(resolveMatchedStyle(gb80g, 'yomi-kou')?.style_id).toBe('back_counter_control')
    expect(resolveMatchedStyle(gb80g, 'kou-neba', 'back_counter_control')?.style_id).toBe(
      'back_counter_control',
    )
  })

  it('アフィリエイト無効時はメーカー公式URLを返し、有効かつURL設定済のときだけショップURLを返す', () => {
    const item = {
      official_url: 'https://www.yonex.co.jp/soft_tennis/voltrage/',
      affiliate: {
        affiliate_enabled: true,
        rakuten_url: 'https://hb.afl.rakuten.co.jp/sample',
        amazon_url: null,
        yahoo_url: null,
      },
    }
    const off = resolveGearUrl(item, { ...gearDb.config, affiliate_enabled: false })
    expect(off.isAffiliate).toBe(false)
    expect(off.url).toBe(item.official_url)
    expect(off.label).toBe('メーカー公式ページを見る')

    const on = resolveGearUrl(item, { ...gearDb.config, affiliate_enabled: true })
    expect(on.isAffiliate).toBe(true)
    expect(on.url).toBe('https://hb.afl.rakuten.co.jp/sample')
    expect(on.label).toBe('ショップで価格・在庫を見る')

    const fallback = resolveGearUrl(
      { ...item, affiliate: { ...item.affiliate, rakuten_url: null } },
      { ...gearDb.config, affiliate_enabled: true },
    )
    expect(fallback.isAffiliate).toBe(false)
    expect(fallback.url).toBe(item.official_url)
  })

  it('用具DB全文・保護者相談メモ・LINE共有URLに禁止表現（硬式絵文字・ハーフボレー・立ち位置の厚い/薄い・出典語）が含まれない', () => {
    const rawJsonText = JSON.stringify(gearDb)
    expect(rawJsonText).not.toMatch(/ハーフボレー|\u{1F3BE}|デュースサイド|アドサイド/u)
    expect(rawJsonText).not.toMatch(/薄[いくさ]|厚[いくさ]/)
    expect(rawJsonText).not.toMatch(/JSTA|連盟|指導資料|手引き|マニュアル|研究|論文|合宿/)

    for (const key of Object.keys(TYPES)) {
      const memo = buildParentConsultationText(key, 'auto', 'junior_standard')
      expect(memo).toContain('【ソフトテニスIQ タイプ診断・用具メモ】')
      expect(memo).toContain('ヨネックス UL1/UXL0、ミズノ 0U/00X')
      expect(memo).not.toMatch(/\u{1F3BE}|ハーフボレー/u)
      const lineUrl = buildLineShareUrl(memo)
      expect(lineUrl.startsWith('https://line.me/R/share?text=')).toBe(true)
    }
  })

  it('全7スタイルに YONEX・MIZUNO 両メーカーの現行ソフトテニスラケットが公平に登録されている', () => {
    expect(gearDb.playstyles).toHaveLength(7)
    for (const ps of gearDb.playstyles) {
      const makers = new Set((ps.representative_rackets || []).map((r) => r.maker))
      expect(makers.has('YONEX'), `${ps.style_id} missing YONEX`).toBe(true)
      expect(makers.has('MIZUNO'), `${ps.style_id} missing MIZUNO`).toBe(true)
      const ins = STYLE_INSIGHTS[ps.style_id]
      expect(ins, `${ps.style_id} missing insight`).toBeTruthy()
      expect(ins.player_voices.length).toBeGreaterThanOrEqual(2)
      expect(JSON.stringify(ins)).not.toMatch(/ハーフボレー|\u{1F3BE}|JSTA|連盟/u)
    }
  })
})
