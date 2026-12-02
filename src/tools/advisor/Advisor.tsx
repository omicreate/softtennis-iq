import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  FileText,
  MessageCircle,
  Printer,
  ShieldAlert,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { href } from '../../shell/route'
import { countEvent } from '../../shell/track'
import { DRILL_QUESTION_COUNT } from '../drill/meta'
import { buildLineShareUrl } from '../type/gear'
import {
  ADVISOR_THEMES,
  COURT_OPTIONS,
  DIFFERENCE_FROM_HARD_TENNIS,
  MINUTE_OPTIONS,
  NEW_MEMBER_GEAR_LETTER,
  PLAYER_OPTIONS,
  buildAdvisorPlan,
  formatAdvisorPlanText,
} from './logic'
import type { AdvisorSection, AdvisorThemeId } from './logic'
import { encodeQr, qrToSvgPath } from './qr'
import './advisor.css'

const HANDOUT_QR_ITEMS = [
  {
    id: 'type',
    title: 'タイプ診断＆用具ガイド',
    caption: '30タイプから自分に合うラケット・ガット・サイズを確認',
    url: 'https://omicreate.github.io/softtennis-iq/?src=advisor_qr#/type',
  },
  {
    id: 'drill',
    title: `ルールドリル（${DRILL_QUESTION_COUNT}問）`,
    caption: '試合の正審コール・チェンジサイズ・基本ルールを練習',
    url: 'https://omicreate.github.io/softtennis-iq/?src=advisor_qr#/drill',
  },
].map((item) => ({ ...item, svg: qrToSvgPath(encodeQr(item.url)) }))

export function Advisor({ section }: { section: AdvisorSection }) {
  useEffect(() => {
    countEvent('softtennis-advisor', 'open')
  }, [])

  return (
    <div className="screen advisor">
      <header className="appbar">
        <a className="icon-btn" href={href()} aria-label="ホームへ戻る">
          <ChevronLeft size={24} />
        </a>
        <div className="appbar-title">
          <span className="brandmark" aria-hidden="true" />
          顧問・指導サポート
        </div>
      </header>

      {section === 'plan' && <PlanBuilder />}
      {section === 'guide' && <FirstThreeWeeksGuide />}
      {section === 'letter' && <ParentLetterTemplate />}

      <nav className="tabbar" aria-label="顧問・指導サポートの切り替え">
        <a
          className="tab"
          href={href('advisor')}
          aria-current={section === 'plan' ? 'page' : undefined}
        >
          <ClipboardList size={20} aria-hidden="true" />
          練習メニュー
        </a>
        <a
          className="tab"
          href={href('advisor', 'guide')}
          aria-current={section === 'guide' ? 'page' : undefined}
        >
          <BookOpen size={20} aria-hidden="true" />
          基本と安全
        </a>
        <a
          className="tab"
          href={href('advisor', 'letter')}
          aria-current={section === 'letter' ? 'page' : undefined}
        >
          <FileText size={20} aria-hidden="true" />
          保護者案内
        </a>
      </nav>
    </div>
  )
}

function PlanBuilder() {
  const [courts, setCourts] = useState<number>(2)
  const [players, setPlayers] = useState<number>(14)
  const [minutes, setMinutes] = useState<number>(90)
  const [themeId, setThemeId] = useState<AdvisorThemeId>('starter')
  const [msg, setMsg] = useState('')

  const plan = buildAdvisorPlan(courts, players, minutes, themeId)

  const copyPlan = async () => {
    countEvent('softtennis-advisor', 'share')
    const text = formatAdvisorPlanText(plan)
    try {
      await navigator.clipboard.writeText(text)
      setMsg('練習メニューをコピーしました（部活連絡やメモに貼れます）')
    } catch {
      setMsg(text)
    }
  }

  const shareLine = () => {
    countEvent('softtennis-advisor', 'share')
    const text = formatAdvisorPlanText(plan)
    window.open(buildLineShareUrl(text), '_blank', 'noopener,noreferrer')
  }

  return (
    <main className="screen-body advisor-body">
      <section className="advisor-intro">
        <p className="eyebrow">FOR ADVISORS &amp; CAPTAINS</p>
        <h1>球出しができなくても回る、今日の練習プラン。</h1>
        <p className="advisor-lead">
          コート面数・人数・時間を選ぶだけで、待機列を作らないローテーションと「見るべき1点」を提案します。
        </p>
      </section>

      <section className="advisor-controls" aria-label="練習条件の選択">
        <div className="adv-field">
          <span className="adv-label">コート面数</span>
          <div className="adv-chips" role="group" aria-label="コート面数">
            {COURT_OPTIONS.map((c) => (
              <button
                key={c.value}
                type="button"
                className={`adv-chip ${courts === c.value ? 'is-active' : ''}`}
                aria-pressed={courts === c.value}
                onClick={() => setCourts(c.value)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="adv-field">
          <span className="adv-label">参加人数</span>
          <div className="adv-chips" role="group" aria-label="参加人数">
            {PLAYER_OPTIONS.map((p) => (
              <button
                key={p.value}
                type="button"
                className={`adv-chip ${players === p.value ? 'is-active' : ''}`}
                aria-pressed={players === p.value}
                onClick={() => setPlayers(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="adv-field">
          <span className="adv-label">練習時間</span>
          <div className="adv-chips" role="group" aria-label="練習時間">
            {MINUTE_OPTIONS.map((m) => (
              <button
                key={m.value}
                type="button"
                className={`adv-chip ${minutes === m.value ? 'is-active' : ''}`}
                aria-pressed={minutes === m.value}
                onClick={() => setMinutes(m.value)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="adv-field">
          <span className="adv-label">今日の重点テーマ</span>
          <div className="adv-theme-grid" role="group" aria-label="今日の重点テーマ">
            {ADVISOR_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`adv-theme-btn ${themeId === t.id ? 'is-active' : ''}`}
                aria-pressed={themeId === t.id}
                onClick={() => setThemeId(t.id)}
              >
                <b>{t.label}</b>
                <small>{t.summary}</small>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="adv-plan-card" aria-labelledby="plan-result-title">
        <div className="adv-plan-head">
          <h2 id="plan-result-title">{plan.theme.label}（計{plan.minutes}分）</h2>
          <span className="adv-density num">1面あたり約{plan.playersPerCourt}人</span>
        </div>
        <p className="adv-print-meta">
          条件：コート{courts}面・参加{players}人・{minutes}分（ソフトテニスIQ 顧問・指導サポート）
        </p>

        <div className="adv-rotation">
          <b>待機ゼロの回し方</b>
          <p>{plan.rotationRule}</p>
        </div>

        <ol className="adv-timeline">
          {plan.blocks.map((b) => (
            <li key={b.order} className="adv-step">
              <div className="adv-step-time num">{b.minutes}分</div>
              <div className="adv-step-body">
                <h3>{b.title}</h3>
                <p>{b.detail}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="adv-watch">
          <b>先生・部長が見るポイントは1つだけ</b>
          <p>{plan.theme.advisorWatchPoint}</p>
        </div>

        <a className="adv-tool-jump" href={href(plan.theme.linkedTool)}>
          <span>{plan.theme.linkedToolLabel}</span>
          <ChevronRight size={18} aria-hidden="true" />
        </a>

        <div className="adv-actions">
          <button type="button" className="btn btn-accent btn-block" onClick={copyPlan}>
            <Copy size={18} aria-hidden="true" />
            今日のメニューをコピー
          </button>
          <button type="button" className="btn btn-ghost btn-block" onClick={shareLine}>
            <MessageCircle size={18} aria-hidden="true" />
            部長・副顧問にLINEで送る
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-block adv-print-btn"
            onClick={() => window.print()}
          >
            <Printer size={18} aria-hidden="true" />
            A4で印刷・PDF保存
          </button>
          {msg && (
            <p className="support-msg" role="status">
              {msg}
            </p>
          )}
        </div>
      </section>
    </main>
  )
}

function FirstThreeWeeksGuide() {
  return (
    <main className="screen-body advisor-body">
      <section className="advisor-intro">
        <p className="eyebrow">QUICK GUIDE</p>
        <h1>未経験でも迷わない、競技の基本と安全管理。</h1>
        <p className="advisor-lead">
          硬式テニスとの違いや、大会引率・季節ごと（夏場・冬場）の練習で押さえておきたい基本ポイントをまとめています。
        </p>
      </section>
      <p className="adv-print-meta">ソフトテニスIQ｜顧問・指導サポート（競技の基本と安全管理ガイド）</p>

      <div className="adv-guide-list">
        {DIFFERENCE_FROM_HARD_TENNIS.map((item) => (
          <article key={item.title} className="adv-guide-card">
            <h2>{item.title}</h2>
            <p>{item.body}</p>
          </article>
        ))}
      </div>

      <section className="adv-safety-box" aria-labelledby="safety-heading">
        <h2 id="safety-heading">
          <ShieldAlert size={18} aria-hidden="true" />
          大会引率・練習試合前の3点チェック
        </h2>
        <ul>
          <li>ゼッケン（4隅留め）・公認ウェア規定は都道府県・中体連/高体連の大会要項を事前確認する</li>
          <li>選手全員が「正審のカウントコール」「チェンジサイズ」「スコアシート記入」を1人でできるかルールドリルで確かめる</li>
          <li>暑い季節はWBGT計または環境省の予測値を確認し、水分・塩分と日陰休憩を徹底する</li>
        </ul>
        <a className="adv-tool-jump" href={href('drill')}>
          <span>部員とルールドリル（10問）を解いて確認する</span>
          <ChevronRight size={18} aria-hidden="true" />
        </a>
      </section>

      <section className="adv-safety-box" aria-labelledby="winter-safety-heading">
        <h2 id="winter-safety-heading">
          <ShieldAlert size={18} aria-hidden="true" />
          冬の練習・インドア大会の4点チェック
        </h2>
        <ul>
          <li>冷えた筋肉での急な強打を避け、軽いジョグ、股関節・肩甲骨の動的ストレッチ、ショートラリーの順で15〜30分かけて段階的に温める</li>
          <li>寒い日はボールの内圧が下がって弾みにくい。腕の力みによる肘・手首の負担を防ぐため、規定の弾み確認と体重移動で運ぶ意識を徹底する</li>
          <li>体育館インドアでは室内用シューズ規定、結露やほこりによる床の滑り、暖房による乾燥時の水分補給、天井・照明接触時の大会特別規則を試合前に確認する</li>
          <li>練習中や練習後に肘・手首を痛がる、押すと痛い、肘が伸びきらない・曲がりきらない、腫れがある場合は練習を止め、早めに整形外科を受診させる</li>
        </ul>
        <button
          type="button"
          className="btn btn-ghost btn-block adv-print-btn"
          onClick={() => {
            countEvent('softtennis-advisor', 'share')
            window.print()
          }}
        >
          <Printer size={18} aria-hidden="true" />
          このガイドをA4で印刷・PDF保存
        </button>
      </section>
    </main>
  )
}

function ParentLetterTemplate() {
  const [copied, setCopied] = useState(false)

  const copyLetter = async () => {
    countEvent('softtennis-advisor', 'share')
    try {
      await navigator.clipboard.writeText(NEW_MEMBER_GEAR_LETTER)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="screen-body advisor-body">
      <section className="advisor-intro">
        <p className="eyebrow">FOR PARENTS &amp; NEW MEMBERS</p>
        <h1>新入部員・保護者への用具案内テンプレート</h1>
        <p className="advisor-lead">
          春の新入部員が「硬式用ラケット」や「上級者用の硬すぎるモデル」を誤って購入し、手首や肘を痛めるのを防ぐための案内文です。そのままコピーして連絡網やプリントにお使いいただけます。
        </p>
      </section>

      <pre className="adv-letter-box">{NEW_MEMBER_GEAR_LETTER}</pre>

      <section className="adv-qr-sheet" aria-labelledby="adv-qr-title">
        <div className="adv-qr-head">
          <h2 id="adv-qr-title">部員配布用QRカード（無料・登録不要）</h2>
          <p>
            このままA4で印刷して配るか、部室・掲示板に貼って新入部員や保護者の方へ案内できます（オフライン生成・通信不要）。
          </p>
        </div>
        <div className="adv-qr-grid">
          {HANDOUT_QR_ITEMS.map((item) => (
            <div key={item.id} className="adv-qr-card">
              <svg
                className="adv-qr-svg"
                viewBox={item.svg.viewBox}
                role="img"
                aria-label={`${item.title}のQRコード`}
                shapeRendering="crispEdges"
              >
                <rect width="100%" height="100%" fill="#ffffff" />
                <path d={item.svg.d} fill="#0e1a2b" />
              </svg>
              <div className="adv-qr-meta">
                <b>{item.title}</b>
                <p>{item.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="adv-actions">
        <button type="button" className="btn btn-accent btn-block" onClick={copyLetter}>
          <Copy size={18} aria-hidden="true" />
          案内文をコピーする
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-block adv-print-btn"
          onClick={() => window.print()}
        >
          <Printer size={18} aria-hidden="true" />
          QR付きA4プリントとして印刷・PDF保存
        </button>
        {copied && (
          <p className="support-msg" role="status">
            保護者向け案内文をコピーしました
          </p>
        )}
      </div>
    </main>
  )
}
