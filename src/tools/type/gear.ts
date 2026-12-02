// タイプ診断（30タイプ）× 用具適合レコメンド＆アプリ内商品紹介ロジック
// 推薦順位はプレースタイル・ポジション・学年体格のみで決まり、アフィリエイト有無では変わらない。
import { href } from '../../shell/route'
import rawGearData from './gear-recommendations.json'
import { isTypeKey, plainName } from './logic'
import { ROLE_OPTIONS, VALID_POSITION_FILTERS, isPositionFilter, roleLabelOf } from './roles'
import type { PositionFilter, RoleMeta } from './roles'

export { ROLE_OPTIONS, VALID_POSITION_FILTERS, isPositionFilter, roleLabelOf }
export type { PositionFilter, RoleMeta }

export interface AffiliateLinks {
  affiliate_enabled: boolean
  rakuten_url: string | null
  amazon_url: string | null
  yahoo_url: string | null
}

export interface GearConfig {
  affiliate_enabled: boolean
  disclosure_label_when_enabled: string
  cta_label_pre_monetization: string
  cta_label_monetization: string
}

export interface MakerSizeSystem {
  maker_key: string
  maker_label: string
  order_rule: string
  weights: { code: string; grams: string; note: string }[]
  grips: { code: string; detail: string }[]
  shop_tip: string
}

export interface GearRacket {
  gear_id: string
  maker: string
  model_name: string
  model_code: string
  maker_category: string
  size_lineup?: string
  spec_summary: string
  caution_note?: string
  db_verified: boolean
  official_url: string
  affiliate: AffiliateLinks
}

export interface GearString {
  gear_id: string
  maker: string
  model_name: string
  model_code: string
  maker_category: string
  gauge: string | null
  structure: string
  fit_note: string
  caution_note?: string
  official_url: string
  affiliate: AffiliateLinks
}

export interface TensionGuide {
  junior_beginner_or_female: string
  junior_standard: string
  high_school_power: string
  maker_range_note: string
}

export interface GearPlaystyle {
  style_id: string
  position: string
  style_name: string
  tagline: string
  tactical_reason: string
  recommended_racket_features: {
    head_size: string
    shaft_length: string
    balance: string
    grip_guidance: string
  }
  representative_rackets: GearRacket[]
  pending_racket_db_note?: string
  recommended_strings: GearString[]
  recommended_tension_lbs: TensionGuide
}

export interface GripSizeItem {
  code: string
  circumference_mm: number
  junior_guidance: string
}

export interface GearDatabase {
  schema_version: string
  updated_at: string
  config: GearConfig
  maker_size_systems: MakerSizeSystem[]
  grip_size_reference: {
    gear_id: string
    maker: string
    title: string
    official_url: string
    sizes: GripSizeItem[]
    note: string
  }
  playstyles: GearPlaystyle[]
  disclaimer: string
}

export const gearDb = rawGearData as GearDatabase

export type TensionTier = 'junior_beginner_or_female' | 'junior_standard' | 'high_school_power'

export const TENSION_TIER_LABELS: Record<TensionTier, string> = {
  junior_beginner_or_female: '中学入門・女子',
  junior_standard: '中学標準',
  high_school_power: '高校・強打',
}

/** 30タイプすべてを7つの style_id へ漏れなく対応付ける決定論マップ（st-brain Layer 4 と同一） */
export const TYPE_30_GEAR_MAP: Record<
  string,
  { auto: string; front: string; back: string }
> = {
  'kou-neba': { auto: 'back_power_drive', front: 'front_attack_poach', back: 'back_power_drive' },
  'kou-yomi': { auto: 'back_power_drive', front: 'front_attack_poach', back: 'back_power_drive' },
  'kou-mae': { auto: 'front_attack_poach', front: 'front_attack_poach', back: 'back_power_drive' },
  'kou-pea': { auto: 'back_power_drive', front: 'front_attack_poach', back: 'back_power_drive' },
  'kou-kodawari': { auto: 'back_power_drive', front: 'front_attack_poach', back: 'back_power_drive' },

  'neba-kou': { auto: 'back_counter_control', front: 'front_solid_block', back: 'back_counter_control' },
  'neba-yomi': { auto: 'back_tenacious_lob', front: 'front_solid_block', back: 'back_tenacious_lob' },
  'neba-mae': { auto: 'front_solid_block', front: 'front_solid_block', back: 'back_tenacious_lob' },
  'neba-pea': { auto: 'back_tenacious_lob', front: 'front_solid_block', back: 'back_tenacious_lob' },
  'neba-kodawari': { auto: 'back_tenacious_lob', front: 'front_solid_block', back: 'back_tenacious_lob' },

  'yomi-kou': { auto: 'back_counter_control', front: 'front_attack_poach', back: 'back_counter_control' },
  'yomi-neba': { auto: 'back_counter_control', front: 'front_solid_block', back: 'back_counter_control' },
  'yomi-mae': { auto: 'front_attack_poach', front: 'front_attack_poach', back: 'back_counter_control' },
  'yomi-pea': { auto: 'back_counter_control', front: 'front_allround', back: 'back_counter_control' },
  'yomi-kodawari': { auto: 'back_counter_control', front: 'front_solid_block', back: 'back_counter_control' },

  'mae-kou': { auto: 'front_attack_poach', front: 'front_attack_poach', back: 'back_power_drive' },
  'mae-neba': { auto: 'front_solid_block', front: 'front_solid_block', back: 'back_tenacious_lob' },
  'mae-yomi': { auto: 'front_attack_poach', front: 'front_attack_poach', back: 'back_counter_control' },
  'mae-pea': { auto: 'front_solid_block', front: 'front_solid_block', back: 'back_tenacious_lob' },
  'mae-kodawari': { auto: 'front_solid_block', front: 'front_solid_block', back: 'back_counter_control' },

  'pea-kou': { auto: 'front_attack_poach', front: 'front_attack_poach', back: 'back_power_drive' },
  'pea-neba': { auto: 'back_tenacious_lob', front: 'front_solid_block', back: 'back_tenacious_lob' },
  'pea-yomi': { auto: 'front_allround', front: 'front_allround', back: 'back_counter_control' },
  'pea-mae': { auto: 'front_attack_poach', front: 'front_attack_poach', back: 'back_counter_control' },
  'pea-kodawari': { auto: 'allround_starter', front: 'front_allround', back: 'back_counter_control' },

  'kodawari-kou': { auto: 'back_power_drive', front: 'front_attack_poach', back: 'back_power_drive' },
  'kodawari-neba': { auto: 'back_tenacious_lob', front: 'front_solid_block', back: 'back_tenacious_lob' },
  'kodawari-yomi': { auto: 'back_counter_control', front: 'front_solid_block', back: 'back_counter_control' },
  'kodawari-mae': { auto: 'front_allround', front: 'front_allround', back: 'back_counter_control' },
  'kodawari-pea': { auto: 'allround_starter', front: 'front_allround', back: 'back_tenacious_lob' },
}

const STYLE_MAP = new Map<string, GearPlaystyle>(
  gearDb.playstyles.map((ps) => [ps.style_id, ps]),
)

export interface CatalogStyleMatch {
  style_id: string
  position: string
  style_name: string
  tagline: string
  recommended_tension_lbs: TensionGuide
}

export type CatalogGearEntry =
  | {
      kind: 'racket'
      gear_id: string
      item: GearRacket
      matchedStyles: CatalogStyleMatch[]
    }
  | {
      kind: 'string'
      gear_id: string
      item: GearString
      matchedStyles: CatalogStyleMatch[]
    }

function buildCatalog(): CatalogGearEntry[] {
  const map = new Map<string, CatalogGearEntry>()

  for (const ps of gearDb.playstyles) {
    const matchInfo: CatalogStyleMatch = {
      style_id: ps.style_id,
      position: ps.position,
      style_name: ps.style_name,
      tagline: ps.tagline,
      recommended_tension_lbs: ps.recommended_tension_lbs,
    }

    for (const r of ps.representative_rackets) {
      const existing = map.get(r.gear_id)
      if (existing) {
        if (!existing.matchedStyles.some((m) => m.style_id === ps.style_id)) {
          existing.matchedStyles.push(matchInfo)
        }
      } else {
        map.set(r.gear_id, {
          kind: 'racket',
          gear_id: r.gear_id,
          item: r,
          matchedStyles: [matchInfo],
        })
      }
    }

    for (const s of ps.recommended_strings) {
      const existing = map.get(s.gear_id)
      if (existing) {
        if (!existing.matchedStyles.some((m) => m.style_id === ps.style_id)) {
          existing.matchedStyles.push(matchInfo)
        }
      } else {
        map.set(s.gear_id, {
          kind: 'string',
          gear_id: s.gear_id,
          item: s,
          matchedStyles: [matchInfo],
        })
      }
    }
  }

  return [...map.values()]
}

export const GEAR_CATALOG: CatalogGearEntry[] = buildCatalog()

export function findGearById(idOrCode?: string): CatalogGearEntry | undefined {
  if (!idOrCode) return undefined
  const needle = idOrCode.trim().toUpperCase()
  return GEAR_CATALOG.find((entry) => {
    if (entry.gear_id.toUpperCase() === needle) return true
    const codes = entry.item.model_code
      .split('/')
      .map((c) => c.trim().toUpperCase())
    return codes.includes(needle)
  })
}

export function getMakerSizeSystem(maker: string): MakerSizeSystem | undefined {
  const m = maker.toUpperCase()
  if (m === 'YONEX') return gearDb.maker_size_systems.find((s) => s.maker_key === 'YONEX')
  if (m === 'MIZUNO') return gearDb.maker_size_systems.find((s) => s.maker_key === 'MIZUNO')
  return undefined
}

export function gearPageHref(gearId: string, fromTypeKey?: string, styleId?: string): string {
  if (isTypeKey(fromTypeKey)) {
    return styleId && STYLE_MAP.has(styleId)
      ? href('gear', gearId, fromTypeKey, styleId)
      : href('gear', gearId, fromTypeKey)
  }
  return href('gear', gearId)
}

export function resolveMatchedStyle(
  entry: CatalogGearEntry,
  fromTypeKey?: string,
  styleId?: string,
): CatalogStyleMatch | undefined {
  if (styleId) {
    const exact = entry.matchedStyles.find((s) => s.style_id === styleId)
    if (exact) return exact
  }
  if (isTypeKey(fromTypeKey)) {
    const resolvedId = resolveStyleIdForType(fromTypeKey)
    const byType = entry.matchedStyles.find((s) => s.style_id === resolvedId)
    if (byType) return byType
  }
  return entry.matchedStyles[0]
}

export function resolveStyleIdForType(typeKey: string, position: PositionFilter = 'auto'): string {
  if (position === '未定') return 'allround_starter'
  if (position === 'オールラウンド') return 'front_allround'
  const entry = TYPE_30_GEAR_MAP[typeKey]
  if (position === 'ダブル前衛') {
    return entry?.front === 'front_attack_poach' ? 'front_attack_poach' : 'front_allround'
  }
  if (position === 'ダブル後衛') {
    if (typeKey.startsWith('kou-')) return 'back_power_drive'
    return typeKey.includes('neba') ? 'back_tenacious_lob' : 'back_counter_control'
  }
  if (position === 'シングラー') {
    return typeKey.includes('kou') ? 'back_power_drive' : 'back_counter_control'
  }
  if (!entry) {
    if (position === '前衛') return 'front_allround'
    if (position === '後衛') return 'back_counter_control'
    return 'allround_starter'
  }
  if (position === '前衛') return entry.front
  if (position === '後衛') return entry.back
  return entry.auto
}

export function resolvePlaystyleForType(
  typeKey: string,
  position: PositionFilter = 'auto',
): GearPlaystyle {
  const id = resolveStyleIdForType(typeKey, position)
  return STYLE_MAP.get(id) ?? STYLE_MAP.get('allround_starter')!
}

/**
 * 収益制約フラグに応じた安全リンク解決（未設定時は必ずメーカー公式URLへフォールバック）
 */
export function resolveGearUrl(
  item: { official_url: string; affiliate?: AffiliateLinks },
  config: GearConfig = gearDb.config,
): { url: string; isAffiliate: boolean; label: string } {
  const enabled = Boolean(config?.affiliate_enabled && item?.affiliate?.affiliate_enabled)
  const affUrl =
    item?.affiliate?.rakuten_url || item?.affiliate?.amazon_url || item?.affiliate?.yahoo_url

  if (enabled && affUrl) {
    return {
      url: affUrl,
      isAffiliate: true,
      label: config.cta_label_monetization || 'ショップで価格・在庫を見る',
    }
  }
  const isPdf = /\.pdf(\?|$)/i.test(item.official_url)
  const isCatalogList = /\/products\/?(\?|$)|\/kachibari(\?|$)/i.test(
    item.official_url,
  )
  const defaultLabel = isPdf
    ? 'メーカー公式カタログ(PDF)を見る'
    : isCatalogList
      ? 'メーカー公式の製品一覧を見る'
      : config?.cta_label_pre_monetization || 'メーカー公式ページを見る'

  return {
    url: item.official_url,
    isAffiliate: false,
    label: defaultLabel,
  }
}

/**
 * 保護者・ショップ店員にそのまま見せられる購入・張替え相談メモを生成（硬式絵文字は不使用）
 */
export function buildParentConsultationText(
  typeKey: string,
  position: PositionFilter = 'auto',
  tensionTier: TensionTier = 'junior_standard',
  shareBaseUrl = 'https://omicreate.github.io/softtennis-iq/',
): string {
  const style = resolvePlaystyleForType(typeKey, position)
  const racket = style.representative_rackets[0]
  const topString = style.recommended_strings[0]
  const cleanBase = shareBaseUrl.replace(/[?#].*$/, '')
  const primaryGear = racket ?? topString
  const gearIntroUrl = primaryGear
    ? `${cleanBase}?src=gear_parent${gearPageHref(primaryGear.gear_id, typeKey)}`
    : ''
  const racketLine = racket
    ? `${racket.maker} ${racket.model_name}（${racket.model_code}）`
    : `${style.recommended_racket_features.head_size}・${style.recommended_racket_features.balance}（店舗で相談）`
  const stringLine = topString
    ? `${topString.maker} ${topString.model_name}（${topString.model_code}）`
    : 'ナイロン系オールラウンド'
  const tension = style.recommended_tension_lbs[tensionTier]
  const diagnosisUrl = `${cleanBase}?src=type_parent#/type/t/${typeKey}`

  const label = position !== 'auto' ? roleLabelOf(position) : ''
  const roleTag = label && label !== style.position && position !== '未定' ? `${label} / ` : ''
  return [
    '【ソフトテニスIQ タイプ診断・用具メモ】',
    `診断タイプ：「${plainName(typeKey)}」（${roleTag}${style.position}・${style.style_name}）`,
    '',
    '次のラケット・ガット張替えの参考メモ：',
    `■ ラケット特徴: ${style.recommended_racket_features.head_size} / ${style.recommended_racket_features.shaft_length}`,
    `■ 参考ラケット: ${racketLine}`,
    `■ 相性の良いガット例: ${stringLine}`,
    `■ 推奨テンション目安（${TENSION_TIER_LABELS[tensionTier]}）: ${tension}`,
    `■ サイズ目安: ${style.recommended_racket_features.grip_guidance}`,
    '※サイズ記号はメーカーごとに規格・並び順が異なります（例：ヨネックス UL1/UXL0、ミズノ 0U/00X）',
    gearIntroUrl ? `■ 用具スペック紹介ページ: ${gearIntroUrl}` : '',
    '',
    '診断結果ページ：',
    diagnosisUrl,
  ]
    .filter(Boolean)
    .join('\n')
}

/**
 * 商品紹介ページ単体からのLINE・店頭相談メモ生成
 */
export function buildSingleGearMemoText(
  entry: CatalogGearEntry,
  tensionTier: TensionTier = 'junior_standard',
  fromTypeKey?: string,
  shareBaseUrl = 'https://omicreate.github.io/softtennis-iq/',
  styleId?: string,
): string {
  const cleanBase = shareBaseUrl.replace(/[?#].*$/, '')
  const pageUrl = `${cleanBase}?src=gear_memo${gearPageHref(entry.gear_id, fromTypeKey, styleId)}`
  const styleMatch = resolveMatchedStyle(entry, fromTypeKey, styleId)
  const tension = styleMatch?.recommended_tension_lbs[tensionTier]

  const specLine =
    entry.kind === 'racket'
      ? `■ 主な仕様: ${entry.item.spec_summary}`
      : `■ ゲージ・構造: ${entry.item.gauge ?? '標準'} / ${entry.item.structure}`

  return [
    '【ソフトテニスIQ 用具スペック確認メモ】',
    `製品名：${entry.item.maker} ${entry.item.model_name}（品番：${entry.item.model_code}）`,
    `分類：${entry.kind === 'racket' ? 'ソフトテニスラケット' : 'ソフトテニス用ストリング（ガット）'}（${entry.item.maker_category}）`,
    specLine,
    tension ? `■ 張りの強さ目安（${TENSION_TIER_LABELS[tensionTier]}）: ${tension}` : '',
    fromTypeKey && isTypeKey(fromTypeKey) ? `■ 診断タイプ: ${plainName(fromTypeKey)}` : '',
    '※サイズ記号や適正テンションは店頭で実際に握ってご相談ください。',
    '',
    '商品紹介・メーカー別サイズ表：',
    pageUrl,
  ]
    .filter(Boolean)
    .join('\n')
}

export function buildLineShareUrl(text: string): string {
  return `https://line.me/R/share?text=${encodeURIComponent(text)}`
}
