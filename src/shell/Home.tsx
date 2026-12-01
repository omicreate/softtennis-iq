import { ArrowUpRight, ChevronRight, Sparkles } from 'lucide-react'
import { DRILL_QUESTION_COUNT } from '../tools/drill/meta'
import { loadProgress } from '../tools/drill/storage'
import { TYPES } from '../tools/type/data'
import { loadLast } from '../tools/type/storage'
import { href } from './route'
import { Support } from './Support'
import { tools, type ToolId } from './tools'
import './home.css'

/** 各ツールのカードに載せる小さな図（その道具の「現物」を見せる） */
function ToolVisual({ id, lastTypeKey }: { id: ToolId; lastTypeKey: string | null }) {
  if (id === 'drill') {
    const p = loadProgress()
    const rate = p.totalAnswered ? Math.round((p.totalCorrect / p.totalAnswered) * 100) : null
    return (
      <div className="tv tv-drill" aria-hidden="true">
        <div className="tv-balls">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} className={i < 6 ? 'ok' : i === 6 ? 'ng' : ''} />
          ))}
        </div>
        <span className="num">{rate === null ? `${DRILL_QUESTION_COUNT}問` : `正答率 ${rate}%`}</span>
      </div>
    )
  }
  if (id === 'type') {
    return (
      <div className="tv tv-type" aria-hidden="true">
        <b className="num">30</b>
        <span>{lastTypeKey ? '診断済' : 'タイプ'}</span>
      </div>
    )
  }
  if (id === 'quiz') {
    return (
      <svg className="tv tv-court" viewBox="0 0 120 64" aria-hidden="true">
        <rect width="120" height="64" rx="6" fill="var(--apron)" />
        <rect x="8" y="10" width="104" height="44" fill="var(--court)" stroke="#fff" strokeWidth="1.2" />
        <line x1="60" y1="6" x2="60" y2="58" stroke="var(--bg)" strokeWidth="3" />
        <circle cx="26" cy="22" r="5" fill="var(--ours)" />
        <circle cx="46" cy="40" r="5" fill="var(--ours)" />
        <rect x="80" y="18" width="9" height="9" rx="2" fill="#fff" />
        <text x="96" y="46" fontSize="20" fontWeight="900" fill="var(--ball)">?</text>
      </svg>
    )
  }
  if (id === 'jinkei') {
    return (
      <svg className="tv tv-court" viewBox="0 0 120 64" aria-hidden="true">
        <rect width="120" height="64" rx="6" fill="var(--apron)" />
        <rect x="8" y="10" width="104" height="44" fill="var(--court)" stroke="#fff" strokeWidth="1.2" />
        <line x1="60" y1="6" x2="60" y2="58" stroke="var(--bg)" strokeWidth="3" />
        <line x1="22" y1="32" x2="112" y2="12" stroke="var(--ball)" strokeWidth="1.2" />
        <line x1="22" y1="32" x2="112" y2="52" stroke="var(--ball)" strokeWidth="1.2" />
        <circle cx="22" cy="32" r="5" fill="var(--ours)" />
        <circle cx="48" cy="22" r="5" fill="var(--ours)" />
        <rect x="88" y="34" width="9" height="9" rx="2" fill="#fff" />
        <rect x="70" y="16" width="9" height="9" rx="2" fill="#fff" />
      </svg>
    )
  }
  return (
    <div className="tv tv-score num" aria-hidden="true">
      <b>3</b>
      <span>2–2</span>
      <b className="opp">2</b>
    </div>
  )
}

/** 姉妹アプリ：子ども・親子・新入部員向けのミニゲーム集（別のアプリ。どこから来たか分かるよう ?src= を付ける） */
export const ASOBI_URL = 'https://omicreate.github.io/softtennis-asobi/?src=st_iq_cross'

export function Home() {
  const lastTypeKey = loadLast()
  const lastType = lastTypeKey ? TYPES[lastTypeKey] : null

  return (
    <div className="screen home">
      <header className="appbar">
        <div className="appbar-title">
          <span className="brandmark" aria-hidden="true" />
          ソフトテニスIQ
        </div>
      </header>
      <main className="screen-body">
        <section className="home-hero">
          <p className="eyebrow">SOFT TENNIS IQ</p>
          <h1>
            動画で見た戦術を、
            <br />
            コートの外でも。
          </h1>
        </section>

        {lastTypeKey && lastType && (
          <section className="my-type-banner" aria-label="あなたの診断タイプ">
            <div className="my-type-head">
              <span className="my-type-badge">
                <Sparkles size={14} aria-hidden="true" />
                あなたの診断タイプ
              </span>
              <strong>{lastType.name.replace('|', '')}</strong>
              <p>{lastType.catch}</p>
            </div>
            <div className="my-type-actions">
              <a className="btn btn-accent my-type-btn" href={href('type', 't', lastTypeKey)}>
                結果・用具を見る
              </a>
              <a className="btn btn-ghost my-type-btn" href={href('jinkei')}>
                陣形ラボで試す
              </a>
            </div>
          </section>
        )}

        <ul className="tool-list">
          {tools.map((tool) => {
            const legacy = tool.status === 'legacy'
            return (
              <li key={tool.id}>
                <a
                  className="tool-card"
                  href={legacy ? tool.legacyUrl : href(tool.id)}
                  {...(legacy ? { target: '_blank', rel: 'noopener' } : {})}
                >
                  <ToolVisual id={tool.id} lastTypeKey={lastTypeKey} />
                  <div className="tool-text">
                    <h2>{tool.name}</h2>
                    <p>{tool.lead}</p>
                    {legacy && <span className="tool-note">新デザインは準備中。今は現行版が開きます</span>}
                  </div>
                  {legacy ? <ArrowUpRight size={20} aria-label="別のページで開く" /> : <ChevronRight size={22} aria-hidden="true" />}
                </a>
              </li>
            )
          })}
        </ul>

        <section className="stakeholders" aria-labelledby="stakeholders-title">
          <h2 id="stakeholders-title" className="eyebrow">
            顧問の先生・部長の方へ
          </h2>
          <div className="stakeholder-list">
            <a className="tool-card stakeholder-card" href={href('advisor')}>
              <div className="tv tv-advisor num" aria-hidden="true">
                <b>90</b>
                <span>分メニュー</span>
              </div>
              <div className="tool-text">
                <h3>顧問・指導サポート</h3>
                <p>球出し不要で待機列を作らない練習メニュー作成、安全基準、新入生への用具案内文。</p>
              </div>
              <ChevronRight size={22} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="sister" aria-labelledby="sister-title">
          <h2 id="sister-title" className="eyebrow">
            姉妹アプリ
          </h2>
          <a className="tool-card sister-card" href={ASOBI_URL} target="_blank" rel="noopener">
            <div className="tv tv-hawk" aria-hidden="true">
              <img src={`${import.meta.env.BASE_URL}hawk-sensei.png`} alt="" width="56" height="56" />
            </div>
            <div className="tool-text">
              <h3>
                ホークアイ先生と
                <wbr />
                あそぼ
              </h3>
              <p>親子や新入部員と、スマホ1台で遊べるソフトテニスのミニゲーム集。</p>
              <span className="tool-note">別のアプリが開きます</span>
            </div>
            <ArrowUpRight size={20} aria-label="別のアプリで開く" />
          </a>
        </section>

        <Support />

        <footer className="home-foot">
          <p>
            戦術ショート動画は Instagram・Threads・YouTube の{' '}
            <a href="https://www.instagram.com/softtennis_iq/" target="_blank" rel="noopener">
              @softtennis_iq
            </a>{' '}
            で配信しています。
          </p>
          <p>
            試合ノートやクイズの記録は、この端末のブラウザにだけ保存されます。リンクから開いた回数と、タイプ診断を使った回数だけを数えています（
            <a href={href('privacy')}>プライバシーと計測</a>）。
          </p>
          <p className="num">© omicreate</p>
        </footer>
      </main>
    </div>
  )
}
