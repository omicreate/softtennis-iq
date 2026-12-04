import { ArrowUpRight, CheckCircle2, ChevronRight, Share2, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { useState } from 'react'
import { DRILL_QUESTION_COUNT } from '../tools/drill/meta'
import { loadProgress } from '../tools/drill/storage'
import { TYPES } from '../tools/type/data'
import { plainName } from '../tools/type/logic'
import { loadLast } from '../tools/type/storage'
import { href } from './route'
import { Support } from './Support'
import { tools, type ToolId } from './tools'
import { countEvent } from './track'
import './home.css'

/** 各ツールのカードに載せるカスタムSVGビジュアル（統一されたナイター・ハイテク戦術デザイン） */
function ToolVisual({ id }: { id: ToolId }) {
  if (id === 'type') {
    return (
      <svg className="tv tv-svg" viewBox="0 0 120 64" aria-hidden="true">
        <defs>
          <linearGradient id="tv-type-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#132640" />
            <stop offset="100%" stopColor="#0b1626" />
          </linearGradient>
          <linearGradient id="tv-type-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d8f04a" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#2a7656" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        <rect width="120" height="64" rx="8" fill="url(#tv-type-bg)" />
        {/* 6軸レーダー外枠・内側ガイド */}
        <polygon points="44,10 64,21 64,43 44,54 24,43 24,21" fill="none" stroke="rgba(184,198,214,0.22)" strokeWidth="1" />
        <polygon points="44,18 57,25 57,39 44,46 31,39 31,25" fill="none" stroke="rgba(184,198,214,0.16)" strokeWidth="0.9" />
        <line x1="44" y1="10" x2="44" y2="54" stroke="rgba(184,198,214,0.14)" strokeWidth="0.8" />
        <line x1="24" y1="21" x2="64" y2="43" stroke="rgba(184,198,214,0.14)" strokeWidth="0.8" />
        <line x1="64" y1="21" x2="24" y2="43" stroke="rgba(184,198,214,0.14)" strokeWidth="0.8" />
        {/* 診断データポリゴン */}
        <polygon points="44,13 61,24 55,41 44,49 29,39 32,22" fill="url(#tv-type-fill)" stroke="#d8f04a" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="44" cy="13" r="2.2" fill="#d8f04a" />
        <circle cx="61" cy="24" r="2.2" fill="#f4e04d" />
        <circle cx="44" cy="49" r="2" fill="#d8f04a" />
        {/* 30タイプバッジ */}
        <rect x="76" y="16" width="34" height="32" rx="7" fill="rgba(216,240,74,0.12)" stroke="rgba(216,240,74,0.38)" strokeWidth="1" />
        <text x="93" y="33" textAnchor="middle" fontSize="14" fontWeight="900" fill="#d8f04a">30</text>
        <text x="93" y="43" textAnchor="middle" fontSize="7" fontWeight="700" fill="#b8c6d6">TYPE</text>
      </svg>
    )
  }

  if (id === 'quiz') {
    return (
      <svg className="tv tv-svg" viewBox="0 0 120 64" aria-hidden="true">
        <defs>
          <linearGradient id="tv-quiz-court" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2f8562" />
            <stop offset="100%" stopColor="#1e5941" />
          </linearGradient>
        </defs>
        <rect width="120" height="64" rx="8" fill="#102136" />
        <rect x="10" y="10" width="100" height="44" rx="3" fill="url(#tv-quiz-court)" stroke="rgba(255,255,255,0.72)" strokeWidth="1.2" />
        <line x1="60" y1="8" x2="60" y2="56" stroke="#0e1a2b" strokeWidth="3" />
        <line x1="60" y1="8" x2="60" y2="56" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
        {/* 曲線ボール軌道 */}
        <path d="M 28 24 Q 58 10 88 38" fill="none" stroke="#d8f04a" strokeWidth="2" strokeDasharray="3.5 2.5" strokeLinecap="round" />
        <circle cx="88" cy="38" r="10" fill="rgba(216,240,74,0.18)" stroke="#d8f04a" strokeWidth="1.2" />
        <text x="88" y="42.5" textAnchor="middle" fontSize="13" fontWeight="900" fill="#d8f04a">?</text>
        {/* 選手 */}
        <circle cx="28" cy="24" r="5" fill="#f4e04d" stroke="#0e1a2b" strokeWidth="1.4" />
        <circle cx="48" cy="40" r="4.8" fill="#f4e04d" stroke="#0e1a2b" strokeWidth="1.4" />
        <rect x="78" y="16" width="9" height="9" rx="2.5" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.2" />
      </svg>
    )
  }

  if (id === 'jinkei') {
    return (
      <svg className="tv tv-svg" viewBox="0 0 120 64" aria-hidden="true">
        <defs>
          <linearGradient id="tv-jinkei-court" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2f8562" />
            <stop offset="100%" stopColor="#1d563f" />
          </linearGradient>
          <linearGradient id="tv-jinkei-cone" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#d8f04a" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#d8f04a" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        <rect width="120" height="64" rx="8" fill="#102136" />
        <rect x="10" y="10" width="100" height="44" rx="3" fill="url(#tv-jinkei-court)" stroke="rgba(255,255,255,0.72)" strokeWidth="1.2" />
        <line x1="60" y1="8" x2="60" y2="56" stroke="#0e1a2b" strokeWidth="3" />
        {/* セオリー扇形 */}
        <polygon points="24,32 110,11 110,53" fill="url(#tv-jinkei-cone)" />
        <line x1="24" y1="32" x2="110" y2="11" stroke="#d8f04a" strokeWidth="1.5" />
        <line x1="24" y1="32" x2="110" y2="53" stroke="#d8f04a" strokeWidth="1.5" />
        <line x1="24" y1="32" x2="110" y2="32" stroke="rgba(216,240,74,0.5)" strokeWidth="1" strokeDasharray="3 2.5" />
        {/* 選手マーカー */}
        <circle cx="24" cy="32" r="8" fill="none" stroke="#d8f04a" strokeWidth="1.2" opacity="0.8" />
        <circle cx="24" cy="32" r="5" fill="#f4e04d" stroke="#0e1a2b" strokeWidth="1.3" />
        <circle cx="48" cy="22" r="4.6" fill="#f4e04d" stroke="#0e1a2b" strokeWidth="1.3" />
        <rect x="86" y="34" width="9" height="9" rx="2.5" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.2" />
        <rect x="70" y="16" width="9" height="9" rx="2.5" fill="#ffffff" stroke="#0e1a2b" strokeWidth="1.2" />
      </svg>
    )
  }

  if (id === 'drill') {
    const p = loadProgress()
    const rate = p.totalAnswered ? Math.round((p.totalCorrect / p.totalAnswered) * 100) : null
    const pct = rate ?? 72
    const r = 18
    const c = 2 * Math.PI * r
    const dash = (pct / 100) * c
    return (
      <svg className="tv tv-svg" viewBox="0 0 120 64" aria-hidden="true">
        <defs>
          <linearGradient id="tv-drill-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#132640" />
            <stop offset="100%" stopColor="#0b1626" />
          </linearGradient>
        </defs>
        <rect width="120" height="64" rx="8" fill="url(#tv-drill-bg)" />
        {/* プログレスリング */}
        <circle cx="34" cy="32" r={r} fill="none" stroke="rgba(184,198,214,0.18)" strokeWidth="4.5" />
        <circle
          cx="34"
          cy="32"
          r={r}
          fill="none"
          stroke="#d8f04a"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          transform="rotate(-90 34 32)"
        />
        <path d="M 27 32.5 L 32 37.5 L 42 27" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        {/* 右側テキスト＆ミニドット */}
        <text x="64" y="27" fontSize="13" fontWeight="900" fill="#ffffff">
          {rate === null ? `${DRILL_QUESTION_COUNT}問` : `${rate}%`}
        </text>
        <text x="64" y="38" fontSize="7.5" fontWeight="700" fill="#8fa4bd">
          {rate === null ? 'RULE DRILL' : '正答率'}
        </text>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={67 + i * 9} cy="48" r="2.6" fill={i < 3 ? '#d8f04a' : i === 3 ? '#ff7a6b' : 'rgba(184,198,214,0.22)'} />
        ))}
      </svg>
    )
  }

  return (
    <svg className="tv tv-svg" viewBox="0 0 120 64" aria-hidden="true">
      <defs>
        <linearGradient id="tv-note-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#142944" />
          <stop offset="100%" stopColor="#0b1626" />
        </linearGradient>
      </defs>
      <rect width="120" height="64" rx="8" fill="url(#tv-note-bg)" />
      {/* スコアボードヘッダー */}
      <rect x="10" y="9" width="100" height="28" rx="6" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
      <text x="30" y="28" textAnchor="middle" fontSize="17" fontWeight="900" fill="#f4e04d">3</text>
      <text x="60" y="26" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#8fa4bd">2 - 2</text>
      <text x="90" y="28" textAnchor="middle" fontSize="17" fontWeight="900" fill="#ffffff">2</text>
      {/* 分析バーチャート */}
      <rect x="14" y="45" width="38" height="4.5" rx="2.2" fill="#d8f04a" />
      <rect x="14" y="52.5" width="24" height="4.5" rx="2.2" fill="#2a7656" />
      <rect x="64" y="45" width="42" height="4.5" rx="2.2" fill="rgba(184,198,214,0.22)" />
      <rect x="64" y="45" width="26" height="4.5" rx="2.2" fill="#f4e04d" />
      <rect x="64" y="52.5" width="42" height="4.5" rx="2.2" fill="rgba(184,198,214,0.22)" />
      <rect x="64" y="52.5" width="16" height="4.5" rx="2.2" fill="#ff7a6b" />
    </svg>
  )
}

/** 姉妹アプリ：子ども・親子・新入部員向けのミニゲーム集（別のアプリ。どこから来たか分かるよう ?src= を付ける） */
export const ASOBI_URL = 'https://omicreate.github.io/softtennis-asobi/?src=st_iq_cross'

export function Home() {
  const lastTypeKey = loadLast()
  const lastType = lastTypeKey ? TYPES[lastTypeKey] : null
  const [inviteMsg, setInviteMsg] = useState('')

  const sharePairInvite = async () => {
    if (!lastTypeKey) return
    countEvent('softtennis-type', 'share')
    const url = `${location.origin}${location.pathname}?src=home_pair#/type/pair/${lastTypeKey}`
    const text = `ソフトテニス ペア相性チェック！\n私は「${plainName(lastTypeKey)}」タイプでした。\n1分で診断すると2人の相性とコンビカードが出るよ！`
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
          <p className="home-hero-lead">
            タイプ診断・陣形・クイズ・ルール・試合分析を1つに。
          </p>
          <ul className="home-trust-pills" role="list" aria-label="アプリの特長">
            <li>
              <CheckCircle2 size={14} aria-hidden="true" />
              完全無料
            </li>
            <li>
              <CheckCircle2 size={14} aria-hidden="true" />
              登録不要
            </li>
            <li>
              <CheckCircle2 size={14} aria-hidden="true" />
              オフラインOK
            </li>
          </ul>
          {!lastTypeKey && (
            <a className="btn btn-accent home-hero-cta" href={href('type')}>
              <Sparkles size={17} aria-hidden="true" />
              まずは約1分でタイプ診断をはじめる
            </a>
          )}
        </section>

        {lastTypeKey && lastType && (
          <section className="my-type-banner" aria-label="あなたの診断タイプ">
            <div className="my-type-head">
              <span className="my-type-badge">
                <Sparkles size={14} aria-hidden="true" />
                あなたの診断タイプ
              </span>
              <strong>{plainName(lastTypeKey)}</strong>
              <p>{lastType.catch}</p>
            </div>
            <div className="my-type-actions">
              <a className="btn btn-accent my-type-btn" href={href('type', 't', lastTypeKey)}>
                結果・用具を見る
              </a>
              <a className="btn btn-ghost my-type-btn" href={href('jinkei')}>
                陣形ラボで試す
              </a>
              <button
                type="button"
                className="btn btn-ghost my-type-btn my-type-invite"
                onClick={sharePairInvite}
              >
                <Share2 size={15} aria-hidden="true" />
                ペアに相性招待リンクを送る
              </button>
            </div>
            <p className="my-type-msg" role="status" hidden={!inviteMsg}>
              {inviteMsg}
            </p>
          </section>
        )}

        {!lastTypeKey && <p className="eyebrow">すべての無料ツール</p>}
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
                  <ToolVisual id={tool.id} />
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

        <section className="home-lp" aria-labelledby="home-lp-title">
          <h2 id="home-lp-title" className="eyebrow">
            ソフトテニスIQでできること
          </h2>
          <div className="home-lp-cases">
            <div className="home-lp-card">
              <span className="home-lp-kicker">
                <Sparkles size={14} aria-hidden="true" />
                選手1人で
              </span>
              <h3>通学中・家で1日3分の戦術トレ</h3>
              <p>タイプ診断と用具確認から、局面クイズ・ルールドリルまでスマホ1台で完結。</p>
            </div>
            <div className="home-lp-card">
              <span className="home-lp-kicker">
                <Users size={14} aria-hidden="true" />
                ペアで作戦会議
              </span>
              <h3>画像共有で3本目の狙いを揃える</h3>
              <p>ペア相性カードや陣形ラボの作戦図をLINEで送り合い、試合前の意思統一に活用。</p>
            </div>
            <div className="home-lp-card">
              <span className="home-lp-kicker">
                <ShieldCheck size={14} aria-hidden="true" />
                安心の設計
              </span>
              <h3>競技規則準拠・メーカー中立</h3>
              <p>スコアや記録は端末内のみ保存（利用回数のみ匿名計測）。すべてのメーカーを公平に扱い、部活配布も安心。</p>
            </div>
          </div>
        </section>

        <section className="stakeholders" aria-labelledby="stakeholders-title">
          <h2 id="stakeholders-title" className="eyebrow">
            顧問の先生・部長の方へ
          </h2>
          <div className="stakeholder-list">
            <a className="tool-card stakeholder-card" href={href('advisor')}>
              <svg className="tv tv-svg" viewBox="0 0 120 64" aria-hidden="true">
                <defs>
                  <linearGradient id="tv-adv-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#142944" />
                    <stop offset="100%" stopColor="#0b1626" />
                  </linearGradient>
                </defs>
                <rect width="120" height="64" rx="8" fill="url(#tv-adv-bg)" />
                {/* タイムラインバー */}
                <rect x="12" y="14" width="22" height="8" rx="4" fill="#d8f04a" />
                <rect x="38" y="14" width="44" height="8" rx="4" fill="rgba(216,240,74,0.28)" />
                <rect x="12" y="28" width="16" height="8" rx="4" fill="#f4e04d" />
                <rect x="32" y="28" width="54" height="8" rx="4" fill="rgba(244,224,77,0.24)" />
                <rect x="12" y="42" width="28" height="8" rx="4" fill="#2a7656" />
                <rect x="44" y="42" width="32" height="8" rx="4" fill="rgba(42,118,86,0.4)" />
                {/* 90mバッジ */}
                <rect x="88" y="14" width="22" height="36" rx="6" fill="rgba(216,240,74,0.12)" stroke="rgba(216,240,74,0.38)" strokeWidth="1" />
                <text x="99" y="31" textAnchor="middle" fontSize="11" fontWeight="900" fill="#d8f04a">90</text>
                <text x="99" y="42" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#b8c6d6">MIN</text>
              </svg>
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
