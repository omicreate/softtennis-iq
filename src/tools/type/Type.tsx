import { BookOpen, ChevronLeft, ChevronRight, Download, RotateCcw, Share2, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PrivacyNotice } from '../../shell/PrivacyNotice'
import { href } from '../../shell/route'
import { Support } from '../../shell/Support'
import { countEvent } from '../../shell/track'
import { saveTypeCardImage } from './cardImage'
import { AXES, AXIS_INFO, PAIR_NOTE, QUESTIONS, TIP, TYPES } from './data'
import type { Axis } from './data'
import { ROLE_OPTIONS, roleLabelOf } from './roles'
import type { PositionFilter } from './roles'
import { GearRecommendationSection } from './GearRecommendationSection'
import { VoiceCard } from './VoiceCard'
import { ECOSYSTEM_MISSIONS } from './insights'
import { isTypeKey, matchOf, plainName, scoreOf } from './logic'
import type { TypeResult } from './logic'
import { renderPairCardBlob } from './pairCardImage'
import { allTypeEntries, analyzePair } from './pairCompat'
import { RadarChart } from './RadarChart'
import { loadLast, loadRole, saveLast, saveRole } from './storage'
import '../drill/drill.css'
import './type.css'

const LETTERS = ['A', 'B', 'C', 'D']

/** 名前は「|」の位置でだけ改行する（言葉の途中で折り返さない） */
function TypeName({ k }: { k: string }) {
  return (
    <>
      {TYPES[k].name.split('|').map((part) => (
        <span key={part} className="nb">
          {part}
        </span>
      ))}
    </>
  )
}

export function Type({ view, partner }: { view?: string; partner?: string }) {
  const isCatalog = view === 'all'
  const shown = !isCatalog && isTypeKey(view) ? view : undefined
  const invitedBy = !isCatalog && !shown && isTypeKey(partner) ? partner : undefined
  return (
    <div className="screen drill type">
      <header className="appbar">
        <a
          className="icon-btn"
          href={shown || isCatalog || invitedBy ? href('type') : href()}
          aria-label={shown || isCatalog || invitedBy ? '診断へ戻る' : 'ホームへ戻る'}
        >
          <ChevronLeft size={24} />
        </a>
        <div className="appbar-title">
          <span className="brandmark" aria-hidden="true" />
          {isCatalog ? '全30タイプ図鑑' : invitedBy ? 'ペア相性チェック' : 'タイプ診断'}
        </div>
      </header>
      <PrivacyNotice inline />
      {isCatalog ? (
        <TypeCatalog />
      ) : shown ? (
        <TypeView k={shown} />
      ) : (
        <Diagnosis key={invitedBy ?? 'solo'} invitedBy={invitedBy} />
      )}
    </div>
  )
}

/** 診断の本体：はじめ → 12問 → 結果 */
function Diagnosis({ invitedBy }: { invitedBy?: string }) {
  const [picks, setPicks] = useState<number[] | null>(null)
  const [result, setResult] = useState<TypeResult | null>(null)
  const [role, setRole] = useState<PositionFilter>(() => loadRole())
  const last = loadLast()

  const handleRoleChange = (next: PositionFilter) => {
    setRole(next)
    saveRole(next)
  }

  useEffect(() => {
    countEvent('softtennis-type', 'open')
  }, [])

  useEffect(() => {
    if (!invitedBy || !loadLast()) return
    let disposed = false
    let cancel: (() => void) | undefined
    void import('./confetti')
      .then((m) => {
        if (!disposed) cancel = m.burstConfetti('pair')
      })
      .catch(() => {})
    return () => {
      disposed = true
      cancel?.()
    }
  }, [invitedBy])

  useEffect(() => {
    if (!result) return
    saveLast(result.key)
    countEvent('softtennis-type', 'finish')
    let disposed = false
    let cancel: (() => void) | undefined
    void import('./confetti')
      .then((m) => {
        if (!disposed) cancel = m.burstConfetti(invitedBy ? 'pair' : 'normal')
      })
      .catch(() => {})
    return () => {
      disposed = true
      cancel?.()
    }
  }, [result, invitedBy])

  // はじめた回数は、やり直しも含めて毎回数える（開いた回数は同じタブで1回なので、完了と比べられるように）
  const start = () => {
    countEvent('softtennis-type', 'start')
    setPicks([])
  }

  if (result) {
    return (
      <Result
        r={result}
        role={role}
        onRoleChange={handleRoleChange}
        onRetry={() => (setResult(null), start())}
        initialPartnerKey={invitedBy}
      />
    )
  }

  if (picks === null) {
    const isInstantPair = Boolean(invitedBy && last)
    return (
      <main className="screen-body type-intro">
        {invitedBy && (
          <section className="type-invite-card" aria-label="相性チェック対象タイプ">
            <p className="eyebrow">PAIR CHECK</p>
            {isInstantPair ? (
              <h1 className="type-invite-title">
                <span className="nb">「{plainName(invitedBy)}」</span>
                <span className="nb">と相性チェック</span>
              </h1>
            ) : (
              <p className="type-invite-title">
                <span className="nb">「{plainName(invitedBy)}」</span>
                <span className="nb">と相性チェック</span>
              </p>
            )}
            <p className="type-invite-catch">{TYPES[invitedBy].catch}</p>
          </section>
        )}
        {invitedBy && last ? (
          <>
            <PairCompatSection
              myKey={last}
              initialPartnerKey={invitedBy}
              heading={
                last === invitedBy ? '同じタイプ同士の相性' : `あなた（${plainName(last)}）との相性`
              }
              hideInvite
            />
            <button type="button" className="btn btn-ghost btn-block" onClick={start}>
              もう一度診断して相性を比べ直す
            </button>
          </>
        ) : (
          <>
            <p className="eyebrow">SOFT TENNIS TYPE</p>
            <h1 className="type-title">
              <span className="nb">あなたの</span>
              <span className="nb">プレースタイルは、</span>
              <span className="nb">30タイプの</span>
              <span className="nb">どれ？</span>
            </h1>
            <p className="type-lead">
              {invitedBy
                ? '12問・1分で診断すると、2人のコンビ相性とペア相性カードがすぐに出ます。'
                : '12問・1分。攻め・ねばり・読み・前へ・ペア力・こだわりの6つから、あなたのタイプと相性のいいペアが分かります。'}
            </p>
            <button type="button" className="btn btn-accent btn-block" onClick={start}>
              {invitedBy ? '1分で診断して2人の相性を見る' : '診断をはじめる'}
            </button>
            <div className="type-role-picker">
              <p className="type-role-label">あなたのポジション・陣形（任意・あとから変更可）</p>
              <div className="gear-pills" role="group" aria-label="ポジション・陣形を選ぶ">
                {ROLE_OPTIONS.filter((r) => r.value !== 'auto').map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    className={`gear-pill type-role-pill ${role === r.value ? 'is-active' : ''}`}
                    aria-pressed={role === r.value}
                    onClick={() => handleRoleChange(role === r.value ? 'auto' : r.value)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
        {last && !invitedBy && (
          <a className="btn btn-ghost btn-block" href={href('type', 't', last)}>
            前回の結果：{plainName(last)}
          </a>
        )}
        <a className="btn btn-ghost btn-block" href={href('type', 'all')}>
          <BookOpen size={17} aria-hidden="true" />
          全30タイプ図鑑を見る
        </a>
        <p className="type-note">遊びの診断です。実力や性格を測るものではありません。答えと結果はどこにも送りません（数えるのは回数だけ）。</p>
      </main>
    )
  }

  const i = picks.length
  const q = QUESTIONS[i]
  const pick = (c: number) => {
    const next = [...picks, c]
    if (next.length === QUESTIONS.length) setResult(scoreOf(next))
    else setPicks(next)
  }
  return (
    <main className="screen-body play type-play">
      <div className="type-progress" aria-hidden="true">
        <i style={{ width: `${(i / QUESTIONS.length) * 100}%` }} />
      </div>
      <p className="eyebrow num">
        Q{i + 1} / {QUESTIONS.length}
      </p>
      <h1 className="prompt">{q.q}</h1>
      <div className="choices" role="group" aria-label="いちばん近いものを選ぶ">
        {q.options.map((op, c) => (
          <button key={`${i}-${c}`} type="button" className="choice" onClick={() => pick(c)}>
            <span className="choice-no num">{LETTERS[c]}</span>
            <span className="choice-text">
              {op.main}
              {op.sub && <small>{op.sub}</small>}
            </span>
          </button>
        ))}
      </div>
      {i > 0 && (
        <button type="button" className="btn btn-quiet" onClick={() => setPicks(picks.slice(0, -1))}>
          ひとつ前に戻る
        </button>
      )}
    </main>
  )
}

/** 診断の結果：見せ場は名前だけ。下に内訳・相性・ひとこと */
function Result({
  r,
  role,
  onRoleChange,
  onRetry,
  initialPartnerKey,
}: {
  r: TypeResult
  role: PositionFilter
  onRoleChange: (next: PositionFilter) => void
  onRetry: () => void
  initialPartnerKey?: string
}) {
  const t = TYPES[r.key]
  const roleLabel = role !== 'auto' ? roleLabelOf(role) : null
  return (
    <main className="screen-body type-result">
      <section className="type-hero">
        <p className="eyebrow">
          あなたのタイプ{roleLabel ? `（${roleLabel}）` : ''}
        </p>
        <h1 className="type-name type-reveal">
          <TypeName k={r.key} />
        </h1>
        <p className="type-catch">{t.catch}</p>
        <p className="type-aruaru">{t.aruaru}</p>
      </section>

      {initialPartnerKey && (
        <PairCompatSection
          myKey={r.key}
          initialPartnerKey={initialPartnerKey}
          heading="招待ペアとの相性結果"
        />
      )}

      <section className="type-block">
        <h2>6つの項目</h2>
        <RadarChart pct={r.pct} main={r.main} sub={r.sub} />
        <div className="type-bars">
          {[...AXES]
            .sort((a, b) => r.pct[b] - r.pct[a])
            .map((a) => (
              <div key={a} className={`type-bar ${a === r.main || a === r.sub ? 'is-top' : ''}`}>
                <span className="type-bar-label">{AXIS_INFO[a].name}</span>
                <span className="type-bar-track">
                  <i style={{ width: `${r.pct[a]}%` }} />
                </span>
                <b className="num">{r.pct[a]}</b>
              </div>
            ))}
        </div>
        <p className="type-note">50 がふつう。1位と2位の組み合わせで、タイプが決まります。</p>
      </section>

      <Details k={r.key} main={r.main} />

      {!initialPartnerKey && <PairCompatSection myKey={r.key} />}

      <GearRecommendationSection typeKey={r.key} role={role} onRoleChange={onRoleChange} />

      <ShareType k={r.key} result={r} />
      <VoiceCard />
      <a className="btn btn-ghost btn-block" href={href('type', 'all')}>
        <BookOpen size={17} aria-hidden="true" />
        他の29タイプも見る（30タイプ図鑑）
      </a>
      <button type="button" className="btn btn-quiet" onClick={onRetry}>
        <RotateCcw size={16} aria-hidden="true" />
        もう一度診断する
      </button>
      <p className="type-note">遊びの診断です。実力や性格を測るものではありません。</p>
      <Support compact />
    </main>
  )
}

/** 相性・ペアになる人へ・上達のひとこと（結果とタイプ紹介で共通） */
function Details({ k, main }: { k: string; main: Axis }) {
  const match = matchOf(k)
  return (
    <>
      <section className="type-block">
        <h2>相性のいいペア</h2>
        <a className="type-match" href={href('type', 't', match)}>
          <b>
            <TypeName k={match} />
          </b>
          <span>{TYPES[match].catch}</span>
        </a>
      </section>
      <section className="type-block">
        <h2>ペアになる人へ</h2>
        <p>{PAIR_NOTE[main]}</p>
      </section>
      <section className="type-block">
        <h2>上達のひとこと・次の一歩</h2>
        <p>{TIP[main]}</p>
        <div className="type-mission-box">
          <p className="type-mission-title">このタイプ専用・アプリ活用3ステップ</p>
          <ul className="type-mission-list">
            <li>
              <a href={href('quiz')}>
                <b>① 局面クイズ</b>：{ECOSYSTEM_MISSIONS[main].quiz_focus} →
              </a>
            </li>
            <li>
              <a href={href('jinkei')}>
                <b>② 陣形ラボ</b>：{ECOSYSTEM_MISSIONS[main].jinkei_focus} →
              </a>
            </li>
            <li>
              <a href={href('note')}>
                <b>③ 試合ノート</b>：{ECOSYSTEM_MISSIONS[main].note_metric} →
              </a>
            </li>
          </ul>
        </div>
      </section>
    </>
  )
}

/** タイプの紹介（共有リンク・相性のリンクから開く） */
function TypeView({ k }: { k: string }) {
  const t = TYPES[k]
  const [a, b] = k.split('-') as [Axis, Axis]
  const last = loadLast()
  return (
    <main className="screen-body type-result">
      <section className="type-hero">
        <p className="eyebrow">
          {AXIS_INFO[a].name} × {AXIS_INFO[b].name}
        </p>
        <h1 className="type-name">
          <TypeName k={k} />
        </h1>
        <p className="type-catch">{t.catch}</p>
        <p className="type-aruaru">{t.aruaru}</p>
      </section>
      {last && (
        <PairCompatSection
          myKey={last}
          initialPartnerKey={k}
          heading={last === k ? '同じタイプ同士の相性' : `あなた（${plainName(last)}）との相性`}
          hideInvite
        />
      )}
      <Details k={k} main={a} />
      <GearRecommendationSection typeKey={k} persistRole={false} />
      <a className="btn btn-accent btn-block" href={last ? href('type') : href('type', 'pair', k)}>
        {last ? '自分のタイプを診断し直す' : '1分で診断してこのタイプと相性を見る'}
      </a>
      <a className="btn btn-ghost btn-block" href={href('type', 'all')}>
        <BookOpen size={17} aria-hidden="true" />
        全30タイプ図鑑を見る
      </a>
      <p className="type-note">遊びの診断です。実力や性格を測るものではありません。</p>
    </main>
  )
}

/** 全30タイプ図鑑（主軸フィルタ＋自分の診断タイプ強調＋詳細遷移） */
function TypeCatalog() {
  const [axisFilter, setAxisFilter] = useState<'all' | Axis>('all')
  const myTypeKey = loadLast()
  const entries = allTypeEntries()
  const visible =
    axisFilter === 'all'
      ? entries
      : entries.filter((e) => e.key.startsWith(`${axisFilter}-`))

  return (
    <main className="screen-body type-catalog">
      <section className="type-catalog-head">
        <p className="eyebrow">30 PLAYSTYLE TYPES</p>
        <h1>全30タイプ図鑑</h1>
        <p className="type-note">
          1位×2位の組み合わせで決まる全30タイプ。タップすると相性のいいペア・用具ガイドが見られます。
        </p>
      </section>

      <div className="gear-pills" role="group" aria-label="1位の項目で絞り込む">
        <button
          type="button"
          className={`gear-pill type-role-pill ${axisFilter === 'all' ? 'is-active' : ''}`}
          aria-pressed={axisFilter === 'all'}
          onClick={() => setAxisFilter('all')}
        >
          すべて ({entries.length})
        </button>
        {AXES.map((ax) => {
          const count = entries.filter((e) => e.key.startsWith(`${ax}-`)).length
          return (
            <button
              key={ax}
              type="button"
              className={`gear-pill type-role-pill ${axisFilter === ax ? 'is-active' : ''}`}
              aria-pressed={axisFilter === ax}
              onClick={() => setAxisFilter(ax)}
            >
              {AXIS_INFO[ax].name} ({count})
            </button>
          )
        })}
      </div>

      <ul className="type-catalog-grid" role="list">
        {visible.map((entry) => {
          const [a, b] = entry.key.split('-') as [Axis, Axis]
          const isMine = entry.key === myTypeKey
          return (
            <li key={entry.key}>
              <a
                className={`type-catalog-card ${isMine ? 'is-mine' : ''}`}
                href={href('type', 't', entry.key)}
              >
                <div className="type-catalog-top">
                  <span className="type-catalog-axes">
                    {AXIS_INFO[a].name} × {AXIS_INFO[b].name}
                  </span>
                  {isMine && (
                    <span className="type-catalog-mine">
                      あなた<span className="sr-only">の診断タイプ</span>
                    </span>
                  )}
                </div>
                <b className="type-catalog-name">{entry.name}</b>
                <p className="type-catalog-catch">{entry.catch}</p>
                <span className="type-catalog-more" aria-hidden="true">
                  詳細・用具を見る
                  <ChevronRight size={15} />
                </span>
              </a>
            </li>
          )
        })}
      </ul>

      <a className="btn btn-accent btn-block" href={href('type')}>
        約1分で自分のタイプを診断する
      </a>
    </main>
  )
}

function PairCompatSection({
  myKey,
  initialPartnerKey,
  heading = '実際のペアと相性チェック',
  hideInvite = false,
}: {
  myKey: string
  initialPartnerKey?: string
  heading?: string
  hideInvite?: boolean
}) {
  const entries = allTypeEntries()
  const [partnerKey, setPartnerKey] = useState(initialPartnerKey ?? '')
  const [pairImgMsg, setPairImgMsg] = useState('')
  const [inviteMsg, setInviteMsg] = useState('')
  const [savingPair, setSavingPair] = useState(false)
  const analysis = partnerKey ? analyzePair(myKey, partnerKey) : null

  useEffect(() => {
    if (initialPartnerKey !== undefined) {
      setPartnerKey(initialPartnerKey)
      setPairImgMsg('')
    }
  }, [initialPartnerKey])

  const shareInvite = async () => {
    countEvent('softtennis-type', 'share')
    const url = `${location.origin}${location.pathname}?src=type_pair#/type/pair/${myKey}`
    const text = `ソフトテニス ペア相性チェック！\n私は「${plainName(myKey)}」タイプでした。\n1分で診断すると2人の相性とコンビカードが出るよ！`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'ソフトテニスIQ ペア相性チェック', text, url })
        setInviteMsg('ペア招待リンクを共有しました')
        return
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`)
      setInviteMsg('ペア招待リンクをコピーしました（LINE等にそのまま貼れます）')
    } catch {
      setInviteMsg(url)
    }
  }

  const activeHeading =
    partnerKey && initialPartnerKey && partnerKey === initialPartnerKey
      ? heading
      : '実際のペアと相性チェック'

  const savePairCard = async () => {
    if (!partnerKey || savingPair) return
    const targetPartner = partnerKey
    setSavingPair(true)
    try {
      countEvent('softtennis-type', 'share')
      const blob = await renderPairCardBlob(myKey, targetPartner)
      if (!blob) {
        setPairImgMsg('画像を作れませんでした')
        return
      }
      const file = new File([blob], `softtennis-pair-${myKey}-${targetPartner}.png`, { type: 'image/png' })
      try {
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'ソフトテニスIQ ペア相性カード',
            text: `ペア相性診断：${plainName(myKey)} × ${plainName(targetPartner)}`,
          })
          setPairImgMsg('ペア相性カードを共有しました')
          return
        }
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return
      }
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = `softtennis-pair-${myKey}-${targetPartner}.png`
      link.click()
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
      setPairImgMsg('ペア相性カードを書き出しました（LINEやストーリーに貼れます）')
    } finally {
      setSavingPair(false)
    }
  }

  return (
    <section className="type-block type-pair-check">
      <h2>
        <Users size={14} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 6 }} />
        {activeHeading}
      </h2>
      <p className="type-note">ペアの診断結果を選ぶと、2人のコンビの強みと意識したい1点が分かります。</p>
      <label className="type-pair-label">
        <span className="sr-only">ペアのタイプを選ぶ</span>
        <select
          className="type-pair-select"
          value={partnerKey}
          onChange={(e) => {
            setPartnerKey(e.target.value)
            setPairImgMsg('')
          }}
        >
          <option value="">ペアのタイプを選ぶ…</option>
          {entries.map((entry) => (
            <option key={entry.key} value={entry.key}>
              {entry.name}（{entry.catch}）
            </option>
          ))}
        </select>
      </label>
      {analysis && (
        <div className="type-pair-card" aria-live="polite">
          <span className="type-pair-badge">{analysis.badge}</span>
          <p className="type-pair-headline">{analysis.headline}</p>
          <p className="type-pair-text">{analysis.scene}</p>
          <p className="type-pair-tip">
            <b>意識したい1点：</b>
            {analysis.tip}
          </p>
          <button
            type="button"
            className="btn btn-accent btn-block type-pair-image-btn"
            disabled={savingPair}
            onClick={savePairCard}
          >
            <Download size={18} aria-hidden="true" />
            {savingPair ? '画像を作成中…' : 'ペア相性カードを画像で保存・共有'}
          </button>
          {pairImgMsg && (
            <p className="support-msg" role="status">
              {pairImgMsg}
            </p>
          )}
        </div>
      )}
      {!hideInvite && (
        <div className="type-pair-invite">
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={shareInvite}
          >
            <Share2 size={16} aria-hidden="true" />
            ペアに招待リンクを送る
          </button>
          {inviteMsg && (
            <p className="support-msg" role="status">
              {inviteMsg}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

function ShareType({ k, result }: { k: string; result?: TypeResult }) {
  const [msg, setMsg] = useState('')
  const [imgMsg, setImgMsg] = useState('')
  const share = async () => {
    countEvent('softtennis-type', 'share')
    const url = `${location.origin}${location.pathname}?src=type_share#/type/t/${k}`
    const text = `ソフトテニス タイプ診断\n私は「${plainName(k)}」タイプ\n${TYPES[k].catch}\nあなたは？ #ソフトテニス`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'ソフトテニス タイプ診断', text, url })
        return
      }
      await navigator.clipboard.writeText(`${text}\n${url}`)
      setMsg('結果をコピーしました')
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
      setMsg(`${text}\n${url}`)
    }
  }
  const saveCard = async () => {
    if (!result) return
    countEvent('softtennis-type', 'share')
    try {
      const mode = await saveTypeCardImage(result)
      setImgMsg(mode === 'shared' ? '画像を共有しました' : '結果カード画像を保存しました')
    } catch {
      setImgMsg('画像の保存に失敗しました')
    }
  }
  return (
    <>
      <div className="type-share">
        <button type="button" className="btn btn-accent btn-block" onClick={share}>
          <Share2 size={18} aria-hidden="true" />
          結果をペアに送る
        </button>
        {msg && (
          <p className="support-msg" role="status">
            {msg}
          </p>
        )}
      </div>
      {result && (
        <div className="type-image-share">
          <button type="button" className="btn btn-ghost btn-block type-image-btn" onClick={saveCard}>
            <Download size={16} aria-hidden="true" />
            結果画像を保存（ストーリー・LINE用）
          </button>
          {imgMsg && (
            <p className="support-msg" role="status">
              {imgMsg}
            </p>
          )}
        </div>
      )}
    </>
  )
}
