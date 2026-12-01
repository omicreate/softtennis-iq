import { ArrowUpRight, ChevronLeft, ChevronRight, Copy, MessageCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PrivacyNotice } from '../../shell/PrivacyNotice'
import { href } from '../../shell/route'
import { countEvent } from '../../shell/track'
import {
  GEAR_CATALOG,
  TENSION_TIER_LABELS,
  buildLineShareUrl,
  buildSingleGearMemoText,
  findGearById,
  gearDb,
  gearPageHref,
  getMakerSizeSystem,
  resolveGearUrl,
  resolveMatchedStyle,
} from './gear'
import type { CatalogGearEntry, TensionTier } from './gear'
import { isTypeKey, plainName } from './logic'
import '../drill/drill.css'
import './type.css'

const TENSION_TIERS: TensionTier[] = [
  'junior_beginner_or_female',
  'junior_standard',
  'high_school_power',
]

export function GearPage({
  gearId,
  fromType,
  styleId,
}: {
  gearId?: string
  fromType?: string
  styleId?: string
}) {
  const entry = findGearById(gearId)
  const validFromType = isTypeKey(fromType) ? fromType : undefined
  const backHref = validFromType ? href('type', 't', validFromType) : href('type')
  const backLabel = validFromType ? '診断結果へ戻る' : 'タイプ診断へ戻る'

  useEffect(() => {
    countEvent('softtennis-type', 'gear_page')
  }, [gearId])

  return (
    <div className="screen drill type">
      <header className="appbar">
        <a className="icon-btn" href={backHref} aria-label={backLabel}>
          <ChevronLeft size={24} />
        </a>
        <div className="appbar-title">
          <span className="brandmark" aria-hidden="true" />
          用具スペック紹介
        </div>
      </header>
      <PrivacyNotice inline />
      {entry ? (
        <GearDetailView entry={entry} validFromType={validFromType} styleId={styleId} />
      ) : (
        <GearDirectoryView validFromType={validFromType} />
      )}
    </div>
  )
}

function GearDetailView({
  entry,
  validFromType,
  styleId,
}: {
  entry: CatalogGearEntry
  validFromType?: string
  styleId?: string
}) {
  const [tier, setTier] = useState<TensionTier>('junior_standard')
  const [copyMsg, setCopyMsg] = useState('')

  const extLink = resolveGearUrl(entry.item)
  const showDisclosure = Boolean(gearDb.config.affiliate_enabled && extLink.isAffiliate)
  const makerSystem = getMakerSizeSystem(entry.item.maker)
  const otherSystems = gearDb.maker_size_systems.filter(
    (s) => s.maker_key !== makerSystem?.maker_key,
  )
  const primaryStyle = resolveMatchedStyle(entry, validFromType, styleId)

  const getBaseUrl = () =>
    typeof location !== 'undefined'
      ? `${location.origin}${location.pathname}`
      : 'https://omicreate.github.io/softtennis-iq/'

  const handleLineShare = () => {
    countEvent('softtennis-type', 'share_parent')
    const text = buildSingleGearMemoText(entry, tier, validFromType, getBaseUrl(), styleId)
    window.open(buildLineShareUrl(text), '_blank', 'noopener,noreferrer')
  }

  const handleCopy = async () => {
    countEvent('softtennis-type', 'gear_copy')
    const text = buildSingleGearMemoText(entry, tier, validFromType, getBaseUrl(), styleId)
    try {
      await navigator.clipboard.writeText(text)
      setCopyMsg('この商品の相談メモをコピーしました')
    } catch {
      setCopyMsg(text)
    }
  }

  return (
    <main className="screen-body type-result gear-page-body">
      <section className="type-hero gear-page-hero">
        <div className="gear-page-badges">
          <span className="gear-pos-tag">
            {entry.kind === 'racket' ? 'ソフトテニスラケット' : 'ストリング（ガット）'}
          </span>
          <span className="gear-maker">{entry.item.maker}</span>
          <span className="gear-code num">品番：{entry.item.model_code}</span>
          {showDisclosure && (
            <span className="gear-pr-badge">{gearDb.config.disclosure_label_when_enabled}</span>
          )}
        </div>
        <h1 className="gear-page-title">{entry.item.model_name}</h1>
        <p className="gear-tagline">{entry.item.maker_category}</p>
      </section>

      {/* 1. どんな選手・戦術に合うか */}
      <section className="type-block">
        <h2>どんなプレースタイルに合うか</h2>
        <p className="gear-page-lead">
          {entry.kind === 'racket' ? entry.item.spec_summary : entry.item.fit_note}
        </p>
        {entry.item.caution_note && (
          <p className="gear-caution gear-caution-block">{entry.item.caution_note}</p>
        )}
        <div className="gear-matched-styles">
          {entry.matchedStyles.map((ms) => (
            <div key={ms.style_id} className="gear-matched-chip">
              <span className="gear-pos-tag">{ms.position}</span>
              <b>{ms.style_name}</b>
              <small>{ms.tagline}</small>
            </div>
          ))}
        </div>
      </section>

      {/* 2. 公表スペック詳細 */}
      <section className="type-block">
        <h2>メーカー公表スペック</h2>
        {entry.kind === 'racket' ? (
          <div className="gear-spec-grid">
            <div className="gear-spec-cell">
              <span>メーカー / 品番</span>
              <b className="num">
                {entry.item.maker} / {entry.item.model_code}
              </b>
            </div>
            <div className="gear-spec-cell">
              <span>カテゴリー</span>
              <b>{entry.item.maker_category}</b>
            </div>
            <div className="gear-spec-cell">
              <span>展開サイズ（メーカー規格）</span>
              <b className="num">{entry.item.size_lineup ?? '店頭・公式ページ参照'}</b>
            </div>
            <div className="gear-spec-cell">
              <span>主な仕様</span>
              <b>{entry.item.spec_summary}</b>
            </div>
          </div>
        ) : (
          <div className="gear-spec-grid">
            <div className="gear-spec-cell">
              <span>メーカー / 品番</span>
              <b className="num">
                {entry.item.maker} / {entry.item.model_code}
              </b>
            </div>
            <div className="gear-spec-cell">
              <span>ゲージ（太さ）</span>
              <b className="num">{entry.item.gauge ?? 'メーカー公式参照'}</b>
            </div>
            <div className="gear-spec-cell">
              <span>分類</span>
              <b>{entry.item.maker_category}</b>
            </div>
            <div className="gear-spec-cell">
              <span>素材・構造</span>
              <b>{entry.item.structure}</b>
            </div>
          </div>
        )}
      </section>

      {/* 3. 張りの強さ（テンション）の目安 */}
      {primaryStyle && (
        <section className="type-block">
          <h2>張りの強さ（テンション）の相談目安</h2>
          <div className="gear-pills" role="group" aria-label="年代・パワー別のテンション切り替え">
            {TENSION_TIERS.map((t) => (
              <button
                key={t}
                type="button"
                className={`gear-pill ${tier === t ? 'is-active' : ''}`}
                aria-pressed={tier === t}
                onClick={() => setTier(t)}
              >
                {TENSION_TIER_LABELS[t]}
              </button>
            ))}
          </div>
          <div className="gear-tension-box">
            <b className="num">{primaryStyle.recommended_tension_lbs[tier]}</b>
            <p>{primaryStyle.recommended_tension_lbs.maker_range_note}</p>
          </div>
        </section>
      )}

      {/* 4. メーカー別のサイズ・重さ表記ガイド（他社との違いを明示） */}
      <section className="type-block">
        <h2>
          {entry.kind === 'racket'
            ? `${entry.item.maker} のサイズ表記と他社との違い`
            : 'ガットの太さ（ゲージ）と素材の見方'}
        </h2>
        {entry.kind === 'racket' ? (
          <>
            {makerSystem && (
              <div className="gear-maker-box">
                <b className="gear-maker-title">{makerSystem.maker_label} の読み方</b>
                <p className="gear-maker-order">{makerSystem.order_rule}</p>
                <ul className="gear-grip-list">
                  {makerSystem.weights.map((w) => (
                    <li key={w.code}>
                      <b className="num">{w.code}</b>（{w.grams}）：{w.note}
                    </li>
                  ))}
                </ul>
                <ul className="gear-grip-list">
                  {makerSystem.grips.map((g) => (
                    <li key={g.code}>
                      グリップ <b className="num">{g.code}</b>：{g.detail}
                    </li>
                  ))}
                </ul>
                <p className="type-note">{makerSystem.shop_tip}</p>
              </div>
            )}
            <details className="gear-details">
              <summary>他メーカー（ミズノ）と握り比べるときは？</summary>
              <div className="gear-details-body">
                <p className="type-note">
                  メーカーが変わると記号や並び順が変わります（例：ヨネックスの UL1 と近い標準帯は、ミズノでは「0U」）。
                </p>
                <div className="gear-maker-systems">
                  {otherSystems.map((sys) => (
                    <div key={sys.maker_key} className="gear-maker-box">
                      <b className="gear-maker-title">{sys.maker_label}</b>
                      <p className="gear-maker-order">{sys.order_rule}</p>
                      <p className="type-note">{sys.shop_tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            </details>
          </>
        ) : (
          <div className="gear-maker-box">
            <ul className="gear-grip-list">
              <li>
                <b>ゲージ（1.20〜1.35mm）</b>
                ：細いほど弾きと回転が良く、太いほど切れにくく打球感が安定します（標準は1.25mm前後）。
              </li>
              <li>
                <b>ナイロンマルチ</b>
                ：細い繊維を束ねた柔らかい構造。衝撃が少なく、入門期やロブ・コントロール重視に最適です。
              </li>
              <li>
                <b>ナイロンモノ</b>
                ：芯糸があるシャープな弾きと耐久性のバランス型。幅広い部活生に使いやすい定番です。
              </li>
              <li>
                <b>ポリエステル / ハイブリッド</b>
                ：スイングが速い中上級・高校生向け。硬めのため中学入門期はナイロン系から始めるのが安全です。
              </li>
            </ul>
          </div>
        )}
      </section>

      {/* 5. メーカー公式ページ案内＆家族・ショップ相談 */}
      <section className="type-block">
        <h2>メーカー公式情報・ショップ相談メモ</h2>
        <div className="gear-ctas">
          <a
            className="btn btn-accent btn-block"
            href={extLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => countEvent('softtennis-type', 'gear_click')}
          >
            {extLink.label}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="btn btn-ghost btn-block gear-line-btn"
            onClick={handleLineShare}
          >
            <MessageCircle size={18} aria-hidden="true" />
            親・家族にLINEで送る（この商品のメモ）
          </button>
          <button type="button" className="btn btn-quiet gear-copy-btn" onClick={handleCopy}>
            <Copy size={16} aria-hidden="true" />
            品番・スペックメモをコピー
          </button>
          {copyMsg && (
            <p className="support-msg" role="status">
              {copyMsg}
            </p>
          )}
        </div>

        <div className="type-next-links">
          {validFromType ? (
            <a className="type-next-link" href={href('type', 't', validFromType)}>
              ← 「{plainName(validFromType)}」の診断結果へ戻る
            </a>
          ) : (
            <a className="type-next-link" href={href('type')}>
              ← 30タイプ診断で自分に合うスペックを探す
            </a>
          )}
          <a className="type-next-link" href={href('gear')}>
            掲載している用具一覧を見る →
          </a>
        </div>

        <p className="type-note">{gearDb.disclaimer}</p>
      </section>
    </main>
  )
}

function GearDirectoryView({ validFromType }: { validFromType?: string }) {
  const rackets = GEAR_CATALOG.filter((e) => e.kind === 'racket')
  const strings = GEAR_CATALOG.filter((e) => e.kind === 'string')

  return (
    <main className="screen-body type-result gear-page-body">
      <section className="type-hero gear-page-hero">
        <p className="eyebrow">SOFT TENNIS GEAR GUIDE</p>
        <h1 className="gear-page-title">ソフトテニス用具スペック図鑑＆メーカー別サイズ表</h1>
        <p className="type-aruaru">
          タイプ診断で参照しているラケット・ストリングの公表スペックと、メーカーごとに異なる重さ・グリップ表記（ヨネックス／ミズノ）の早見ガイドです。
        </p>
      </section>

      <section className="type-block">
        <h2>メーカー別 重さ・グリップサイズ早見表</h2>
        <div className="gear-maker-systems">
          {gearDb.maker_size_systems.map((sys) => (
            <div key={sys.maker_key} className="gear-maker-box">
              <b className="gear-maker-title">{sys.maker_label}</b>
              <p className="gear-maker-order">{sys.order_rule}</p>
              <p className="type-note">{sys.shop_tip}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="type-block">
        <h2>掲載ラケット（{rackets.length}機種）</h2>
        <div className="gear-cards">
          {rackets.map((e) => (
            <a
              key={e.gear_id}
              className="gear-card gear-card-link"
              href={gearPageHref(e.gear_id, validFromType)}
            >
              <div className="gear-card-top">
                <span className="gear-maker">{e.item.maker}</span>
                <span className="gear-code num">{e.item.model_code}</span>
              </div>
              <b className="gear-model">{e.item.model_name}</b>
              <p className="gear-meta">{e.item.spec_summary}</p>
              <span className="gear-link">
                商品の特徴・サイズ表記を見る
                <ChevronRight size={15} aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="type-block">
        <h2>掲載ストリング・ガット（{strings.length}種）</h2>
        <div className="gear-cards">
          {strings.map((e) => (
            <a
              key={e.gear_id}
              className="gear-card gear-card-link"
              href={gearPageHref(e.gear_id, validFromType)}
            >
              <div className="gear-card-top">
                <span className="gear-maker">{e.item.maker}</span>
                <span className="gear-code num">
                  {e.item.model_code}
                  {e.kind === 'string' && e.item.gauge ? ` / ${e.item.gauge}` : ''}
                </span>
              </div>
              <b className="gear-model">{e.item.model_name}</b>
              <p className="gear-meta">
                {e.kind === 'string' ? e.item.fit_note : e.item.maker_category}
              </p>
              <span className="gear-link">
                商品の特徴・仕様を見る
                <ChevronRight size={15} aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      <a className="btn btn-accent btn-block" href={href('type')}>
        30タイプ診断で自分に合うスペックを調べる
      </a>
      <p className="type-note">{gearDb.disclaimer}</p>
    </main>
  )
}
