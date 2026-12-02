import { ChevronRight, Copy, MessageCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { countEvent } from '../../shell/track'
import {
  ROLE_OPTIONS,
  TENSION_TIER_LABELS,
  buildLineShareUrl,
  buildParentConsultationText,
  gearDb,
  gearPageHref,
  resolvePlaystyleForType,
} from './gear'
import type { PositionFilter, TensionTier } from './gear'
import { STYLE_INSIGHTS } from './insights'
import { loadRole, saveRole } from './storage'

const TENSION_TIERS: TensionTier[] = [
  'junior_beginner_or_female',
  'junior_standard',
  'high_school_power',
]

export function GearRecommendationSection({
  typeKey,
  role,
  onRoleChange,
  persistRole = true,
}: {
  typeKey: string
  role?: PositionFilter
  onRoleChange?: (next: PositionFilter) => void
  /** 共有リンク閲覧時は訪問者の保存済み役割を読み書きしない */
  persistRole?: boolean
}) {
  const [localPos, setLocalPos] = useState<PositionFilter>(() =>
    role ?? (persistRole ? loadRole() : 'auto'),
  )
  const pos = role ?? localPos
  const setPos = (next: PositionFilter) => {
    setLocalPos(next)
    if (onRoleChange) {
      onRoleChange(next)
    } else if (persistRole) {
      saveRole(next)
    }
  }
  const [tier, setTier] = useState<TensionTier>('junior_standard')
  const [makerFilter, setMakerFilter] = useState<'ALL' | 'YONEX' | 'MIZUNO'>('ALL')
  const [showAllRackets, setShowAllRackets] = useState(false)
  const [copyMsg, setCopyMsg] = useState('')
  const sectionRef = useRef<HTMLElement | null>(null)

  const style = resolvePlaystyleForType(typeKey, pos)
  const activeRoleMeta = ROLE_OPTIONS.find((r) => r.value === pos)
  const insight = STYLE_INSIGHTS[style.style_id]
  const filteredRackets =
    makerFilter === 'ALL'
      ? style.representative_rackets
      : style.representative_rackets.filter((r) => r.maker === makerFilter)
  const visibleRackets = showAllRackets ? filteredRackets : filteredRackets.slice(0, 2)
  const hiddenCount = Math.max(0, filteredRackets.length - visibleRackets.length)
  const showDisclosure = Boolean(gearDb.config.affiliate_enabled)

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          countEvent('softtennis-type', 'gear_view')
          obs.disconnect()
        }
      },
      { threshold: 0.5 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const getBaseUrl = () =>
    typeof location !== 'undefined'
      ? `${location.origin}${location.pathname}`
      : 'https://omicreate.github.io/softtennis-iq/'

  const handleParentLineShare = () => {
    countEvent('softtennis-type', 'share_parent')
    const text = buildParentConsultationText(typeKey, pos, tier, getBaseUrl())
    window.open(buildLineShareUrl(text), '_blank', 'noopener,noreferrer')
  }

  const handleCopySpec = async () => {
    countEvent('softtennis-type', 'gear_copy')
    const text = buildParentConsultationText(typeKey, pos, tier, getBaseUrl())
    try {
      await navigator.clipboard.writeText(text)
      setCopyMsg('相談用スペックメモをコピーしました')
    } catch {
      setCopyMsg(text)
    }
  }

  return (
    <section
      id="gear-recommendation-section"
      ref={sectionRef}
      className="type-block gear-sec"
      aria-labelledby="gear-sec-title"
    >
      <div className="gear-head">
        <h2 id="gear-sec-title">このタイプの戦術に合う用具スペック</h2>
        {showDisclosure && (
          <span className="gear-pr-badge">{gearDb.config.disclosure_label_when_enabled}</span>
        )}
      </div>

      {/* ポジション・陣形切り替えピル（前衛・後衛・W前衛・W後衛・オールラウンド・シングラー・入門） */}
      <div className="gear-pills" role="group" aria-label="ポジションに合わせて切り替え">
        {ROLE_OPTIONS.map((p) => (
          <button
            key={p.value}
            type="button"
            className={`gear-pill ${pos === p.value ? 'is-active' : ''}`}
            aria-pressed={pos === p.value}
            onClick={() => setPos(p.value)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {activeRoleMeta?.formationTip && (
        <p className="gear-formation-tip">
          <b>{activeRoleMeta.label}の着眼点：</b>
          {activeRoleMeta.formationTip}
        </p>
      )}

      <div className="gear-style-summary">
        <p className="gear-style-title">
          <span className="gear-pos-tag">{pos === 'auto' ? style.position : activeRoleMeta?.label ?? style.position}</span>
          <b>{style.style_name}</b>
        </p>
        <p className="gear-tagline">{style.tagline}</p>
        <p className="gear-reason">{style.tactical_reason}</p>
      </div>

      {/* SoftTennis IQ 独自分析 ＆ 競技者のリアルな声 */}
      {insight && (
        <div className="gear-insight-box">
          <p className="gear-insight-kicker">SOFT TENNIS IQ 独自分析</p>
          <p className="gear-insight-angle">{insight.stiq_angle}</p>
          <div className="gear-voices">
            <p className="gear-voices-label">競技現場のリアルな声・実戦の気づき</p>
            <ul>
              {insight.player_voices.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
          <p className="gear-pitfall">
            <b>やりがちな落とし穴：</b>
            {insight.pitfall}
          </p>
        </div>
      )}

      {/* ラケット推奨スペック4項目 */}
      <div className="gear-spec-grid">
        <div className="gear-spec-cell">
          <span>フェイス面積</span>
          <b>{style.recommended_racket_features.head_size}</b>
        </div>
        <div className="gear-spec-cell">
          <span>シャフト長</span>
          <b>{style.recommended_racket_features.shaft_length}</b>
        </div>
        <div className="gear-spec-cell">
          <span>バランス</span>
          <b>{style.recommended_racket_features.balance}</b>
        </div>
        <div className="gear-spec-cell">
          <span>メーカー別サイズ目安</span>
          <b>{style.recommended_racket_features.grip_guidance}</b>
        </div>
      </div>

      {/* 代表ラケット または ショップ相談スペック案内 */}
      <div className="gear-subblock">
        <div className="gear-subhead-row">
          <h3>参考ラケット（現行モデル）</h3>
          <div className="gear-maker-pills" role="group" aria-label="メーカーで絞り込む">
            {(['ALL', 'YONEX', 'MIZUNO'] as const).map((mk) => (
              <button
                key={mk}
                type="button"
                className={`gear-maker-pill ${makerFilter === mk ? 'is-active' : ''}`}
                aria-pressed={makerFilter === mk}
                onClick={() => setMakerFilter(mk)}
              >
                {mk === 'ALL' ? 'すべて' : mk}
              </button>
            ))}
          </div>
        </div>
        {visibleRackets.length > 0 ? (
          <>
            <div className="gear-cards">
              {visibleRackets.map((racket) => (
                <a
                  key={racket.gear_id}
                  className="gear-card gear-card-link"
                  href={gearPageHref(racket.gear_id, typeKey, style.style_id)}
                  onClick={() => countEvent('softtennis-type', 'gear_open')}
                >
                  <div className="gear-card-top">
                    <span className="gear-maker">{racket.maker}</span>
                    <span className="gear-code num">
                      {racket.maker_category}
                      {racket.size_lineup ? ` / ${racket.size_lineup}` : ''}
                    </span>
                  </div>
                  <b className="gear-model">{racket.model_name}</b>
                  <p className="gear-meta">{racket.spec_summary}</p>
                  {racket.caution_note && <p className="gear-caution">{racket.caution_note}</p>}
                  <span className="gear-link">
                    商品の特徴・メーカー別サイズを見る
                    <ChevronRight size={15} aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
            {(hiddenCount > 0 || showAllRackets) && filteredRackets.length > 2 && (
              <button
                type="button"
                className="btn btn-ghost btn-block gear-expand-btn"
                onClick={() => setShowAllRackets((v) => !v)}
              >
                {showAllRackets
                  ? 'おすすめ2本に戻す'
                  : `他グレード・他モデルを見る（あと${hiddenCount}本 / 全${filteredRackets.length}本）`}
              </button>
            )}
          </>
        ) : null}
        {style.pending_racket_db_note && (
          <p className="gear-shop-note">{style.pending_racket_db_note}</p>
        )}
      </div>

      {/* 相性の良いガット（ストリング） */}
      <div className="gear-subblock">
        <h3>相性の良いガット（ストリング）</h3>
        <div className="gear-cards">
          {style.recommended_strings.map((st) => (
            <a
              key={st.gear_id}
              className="gear-card gear-card-link"
              href={gearPageHref(st.gear_id, typeKey, style.style_id)}
              onClick={() => countEvent('softtennis-type', 'gear_open')}
            >
              <div className="gear-card-top">
                <span className="gear-maker">{st.maker}</span>
                <span className="gear-code num">
                  {st.model_code}
                  {st.gauge ? ` / ${st.gauge}` : ''}
                </span>
              </div>
              <b className="gear-model">{st.model_name}</b>
              <p className="gear-meta">{st.fit_note}</p>
              {st.caution_note && <p className="gear-caution">{st.caution_note}</p>}
              <span className="gear-link">
                商品の特徴・仕様を見る
                <ChevronRight size={15} aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* 学年・タイプ別 推奨テンション目安 */}
      <div className="gear-subblock">
        <h3>張りの強さ（テンション）の目安</h3>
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
          <b className="num">{style.recommended_tension_lbs[tier]}</b>
          <p>{style.recommended_tension_lbs.maker_range_note}</p>
        </div>
      </div>

      {/* 実戦セッティング事例（メーカー中立の参考例） */}
      {insight?.sample_setups && insight.sample_setups.length > 0 && (
        <div className="gear-subblock" aria-labelledby="gear-setups-title">
          <h3 id="gear-setups-title">実戦セッティング事例（参考例）</h3>
          <div className="gear-setups">
            {insight.sample_setups.map((setup) => (
              <div key={setup.combo} className="gear-setup-card">
                <div className="gear-setup-head">
                  <span className="gear-maker">{setup.maker}</span>
                  <span className="gear-setup-tension num">{setup.tension}</span>
                </div>
                <b className="gear-setup-combo">{setup.combo}</b>
                <p className="gear-setup-note">{setup.note}</p>
              </div>
            ))}
          </div>
          <p className="type-note">
            ※組み合わせは一例です。学年・筋力・季節（冬は1〜2ポンド下げ）に合わせて店頭で相談してください。
          </p>
        </div>
      )}

      {/* メーカー別サイズ早見表＆免責アコーディオン */}
      <details className="gear-details">
        <summary>メーカー別 重さ・グリップサイズ早見表（ヨネックス／ミズノ）</summary>
        <div className="gear-details-body">
          <p className="type-note">
            ソフトテニスラケットはメーカーごとに「重さ記号」「グリップ番号の基準」「書く順番」が異なります。店頭で別メーカーを握り比べるときは以下を目安にしてください。
          </p>
          <div className="gear-maker-systems">
            {gearDb.maker_size_systems.map((sys) => (
              <div key={sys.maker_key} className="gear-maker-box">
                <b className="gear-maker-title">{sys.maker_label}</b>
                <p className="gear-maker-order">{sys.order_rule}</p>
                <ul className="gear-grip-list">
                  {sys.weights.map((w) => (
                    <li key={w.code}>
                      <b className="num">{w.code}</b>（{w.grams}）：{w.note}
                    </li>
                  ))}
                </ul>
                <ul className="gear-grip-list">
                  {sys.grips.map((g) => (
                    <li key={g.code}>
                      グリップ <b className="num">{g.code}</b>：{g.detail}
                    </li>
                  ))}
                </ul>
                <p className="type-note">{sys.shop_tip}</p>
              </div>
            ))}
          </div>
          <p className="type-note">{gearDb.grip_size_reference.note}</p>
          <p className="type-note">{gearDb.disclaimer}</p>
        </div>
      </details>

      {/* 保護者・ショップ相談ワンタップ導線 */}
      <div className="gear-ctas">
        <button
          type="button"
          className="btn btn-ghost btn-block gear-line-btn"
          onClick={handleParentLineShare}
        >
          <MessageCircle size={18} aria-hidden="true" />
          親にLINEで相談する（スペック送信）
        </button>
        <button type="button" className="btn btn-quiet gear-copy-btn" onClick={handleCopySpec}>
          <Copy size={16} aria-hidden="true" />
          ショップ相談メモをコピー
        </button>
        {copyMsg && (
          <p className="support-msg" role="status">
            {copyMsg}
          </p>
        )}
      </div>
    </section>
  )
}
