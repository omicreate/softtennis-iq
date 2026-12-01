import { ArrowUpRight, CheckCircle2, ChevronLeft, Copy, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { href } from '../../shell/route'
import { countEvent } from '../../shell/track'
import {
  GOVERNANCE_PROMISES,
  INQUIRY_TOPICS,
  PARTNERSHIP_PLANS,
  PLATFORM_STATS,
} from './data'
import type { InquiryTopicId } from './data'
import './partners.css'

export function Partners() {
  const [topicId, setTopicId] = useState<InquiryTopicId>('product_tieup')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    countEvent('softtennis-partners', 'open')
  }, [])

  const selectedTopic = INQUIRY_TOPICS.find((t) => t.id === topicId) ?? INQUIRY_TOPICS[0]

  const copyTemplate = async () => {
    countEvent('softtennis-partners', 'share')
    try {
      await navigator.clipboard.writeText(selectedTopic.templateBody)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="screen partners">
      <header className="appbar">
        <a className="icon-btn" href={href()} aria-label="ホームへ戻る">
          <ChevronLeft size={24} />
        </a>
        <div className="appbar-title">
          <span className="brandmark" aria-hidden="true" />
          メーカー協賛・メディアキット
        </div>
      </header>

      <main className="screen-body partners-body">
        <section className="partners-hero">
          <p className="eyebrow">MEDIA KIT &amp; PARTNERSHIPS</p>
          <h1>選手・保護者・部活顧問へ、誠実に届くソフトテニス専門基盤。</h1>
          <p className="partners-lead">
            ソフトテニスIQは、縦型戦術ショート動画とコートサイドWebアプリを統合した専門プラットフォームです。中高生本人だけでなく、購入を決裁する保護者や指導現場の先生まで一気通貫でつなぎます。
          </p>
        </section>

        <section className="partners-stats" aria-label="主な実績と基盤規模">
          {PLATFORM_STATS.map((s) => (
            <div key={s.label} className="p-stat-card">
              <b className="num">{s.value}</b>
              <span>{s.label}</span>
              <small>{s.sub}</small>
            </div>
          ))}
        </section>

        <section className="partners-governance" aria-labelledby="gov-title">
          <h2 id="gov-title">
            <ShieldCheck size={18} aria-hidden="true" />
            パートナー様・選手への3つの約束
          </h2>
          <ul>
            {GOVERNANCE_PROMISES.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </section>

        <section className="partners-plans" aria-labelledby="plans-title">
          <h2 id="plans-title" className="section-title">
            協賛・連携メニュー
          </h2>
          <div className="p-plan-list">
            {PARTNERSHIP_PLANS.map((plan) => (
              <article key={plan.code} className="p-plan-card">
                <div className="p-plan-head">
                  <span className="p-plan-code num">{plan.code}</span>
                  <span className="p-plan-target">{plan.target}</span>
                </div>
                <h3>{plan.title}</h3>
                <p>{plan.summary}</p>
                <ul className="p-plan-items">
                  {plan.deliverables.map((d) => (
                    <li key={d}>
                      <CheckCircle2 size={15} aria-hidden="true" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="partners-contact" aria-labelledby="contact-title">
          <h2 id="contact-title" className="section-title">
            お問い合わせ・資料のご相談
          </h2>
          <p className="partners-lead">
            ご相談内容を選ぶと連絡用テンプレートが作成されます。コピーのうえ、公式Instagramアカウント（@softtennis_iq）のダイレクトメッセージへお送りください。
          </p>

          <div className="p-topic-chips" role="group" aria-label="ご相談種別">
            {INQUIRY_TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`p-topic-chip ${topicId === t.id ? 'is-active' : ''}`}
                aria-pressed={topicId === t.id}
                onClick={() => {
                  setTopicId(t.id)
                  setCopied(false)
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <pre className="p-template-box">{selectedTopic.templateBody}</pre>

          <div className="p-contact-actions">
            <button type="button" className="btn btn-accent btn-block" onClick={copyTemplate}>
              <Copy size={18} aria-hidden="true" />
              お問い合わせ文面をコピー
            </button>
            {copied && (
              <p className="support-msg" role="status">
                文面をコピーしました。公式アカウントのDMに貼り付けてお送りください。
              </p>
            )}
            <a
              className="btn btn-ghost btn-block"
              href="https://www.instagram.com/softtennis_iq/"
              target="_blank"
              rel="noopener noreferrer"
            >
              公式Instagram（@softtennis_iq）を開く
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>
    </div>
  )
}
