import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  answerKey,
  fetchCurrentQuestion,
  isVoiceOptedOut,
  isWeekSkipped,
  loadAnswered,
  loadVoiceContext,
  markWeekSkipped,
  sendVoice,
} from '../../shell/voice'
import { type CurrentQuestionPayload, validateFreeText } from '../../shell/voiceQuestions'

export function VoiceCard() {
  const [optedOut] = useState(() => isVoiceOptedOut())
  const [data, setData] = useState<CurrentQuestionPayload | null>(null)
  const [closed, setClosed] = useState(false)
  const [justSent, setJustSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [needRegion, setNeedRegion] = useState(false)
  const [regionSent, setRegionSent] = useState(false)
  const [showFree, setShowFree] = useState(false)
  const [freeText, setFreeText] = useState('')
  const [freeSent, setFreeSent] = useState(false)

  useEffect(() => {
    if (optedOut) return
    let active = true
    void fetchCurrentQuestion().then((res) => {
      if (!active || !res) return
      if (
        isWeekSkipped(res.wk, res.question.id) ||
        loadAnswered().includes(answerKey(res.wk, res.question.id))
      ) {
        return
      }
      setNeedRegion(!loadVoiceContext().region && res.question.id !== 'region')
      setData(res)
    })
    return () => {
      active = false
    }
  }, [optedOut])

  if (optedOut || closed || !data) return null

  const { wk, question, followups } = data
  const maxLen = followups?.free_worry?.maxLen ?? 40

  const handleSkipWeek = () => {
    markWeekSkipped(wk, question.id)
    setClosed(true)
  }

  const handleChipTap = async (optId: string) => {
    if (sending) return
    setSending(true)
    setErrorMsg(null)
    const ok = await sendVoice(wk, question.id, [optId])
    setSending(false)
    if (!ok) {
      setErrorMsg('送れませんでした。電波のよい所でもう一度タップしてね')
      return
    }
    setJustSent(true)
  }

  const handleRegionTap = async (regionId: string) => {
    if (sending) return
    setSending(true)
    setErrorMsg(null)
    const ok = await sendVoice(wk, 'region', [regionId])
    setSending(false)
    if (!ok) {
      setErrorMsg('送れませんでした。電波のよい所でもう一度タップしてね')
      return
    }
    setNeedRegion(false)
    setRegionSent(true)
  }

  const handleFreeSubmit = async () => {
    if (sending) return
    const check = validateFreeText(freeText, maxLen)
    if (!check.ok) {
      setErrorMsg(check.error)
      return
    }
    setSending(true)
    setErrorMsg(null)
    const ok = await sendVoice(wk, 'free_worry', [], freeText)
    setSending(false)
    if (!ok) {
      setErrorMsg('送れませんでした。電波のよい所でもう一度タップしてね')
      return
    }
    setFreeSent(true)
    setShowFree(false)
    setFreeText('')
  }

  if (justSent) {
    return (
      <section className="type-block voice-card" aria-label="今週の1問">
        <div className="voice-head">
          <p className="voice-thanks">ありがとう！</p>
          <button
            type="button"
            className="voice-close-btn"
            aria-label="閉じる"
            onClick={() => setClosed(true)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="voice-sub">これからの動画とアプリづくりに活かします。</p>

        {needRegion && !regionSent && followups?.region?.options && (
          <div className="voice-followup">
            <p className="voice-followup-label">よければ地方も（任意）</p>
            <div className="voice-chips" role="group" aria-label={followups.region.title}>
              {followups.region.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="voice-chip"
                  disabled={sending}
                  onClick={() => handleRegionTap(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {regionSent && <p className="voice-hint">地方もありがとう！</p>}

        {!freeSent && !showFree && (
          <button type="button" className="voice-link-btn" onClick={() => setShowFree(true)}>
            ひとこと送る（任意）
          </button>
        )}

        {showFree && !freeSent && (
          <div className="voice-text-wrap">
            <textarea
              className="voice-textarea"
              aria-label={`いま一番困っている場面（${maxLen}字まで）`}
              maxLength={maxLen}
              rows={2}
              placeholder="例：前衛のポーチに出るタイミングがわからない"
              value={freeText}
              onChange={(e) => {
                setErrorMsg(null)
                setFreeText(e.target.value)
              }}
            />
            <div className="voice-text-meta">
              <span>名前・学校名・チーム名は書かないでね</span>
              <span>{[...freeText].length}/{maxLen}</span>
            </div>
            <div className="voice-actions">
              <button
                type="button"
                className="btn btn-accent"
                disabled={sending || !validateFreeText(freeText, maxLen).ok}
                onClick={handleFreeSubmit}
              >
                {sending ? '送信中…' : '送る'}
              </button>
            </div>
          </div>
        )}

        {freeSent && <p className="voice-hint">ひとこともありがとう！</p>}

        {errorMsg && (
          <p className="voice-error" role="alert">
            {errorMsg}
          </p>
        )}
      </section>
    )
  }

  return (
    <section className="type-block voice-card" aria-labelledby="voice-card-heading">
      <div className="voice-head">
        <h2 id="voice-card-heading">今週の1問</h2>
        <button
          type="button"
          className="voice-close-btn"
          aria-label="今週は答えない"
          onClick={handleSkipWeek}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <p className="voice-sub">タップするだけ・名前なしで集計します</p>

      <p className="voice-question">{question.title}</p>

      <div className="voice-chips" role="group" aria-label={question.title}>
        {question.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className="voice-chip"
            disabled={sending}
            onClick={() => handleChipTap(opt.id)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <p className="voice-error" role="alert">
          {errorMsg}
        </p>
      )}
    </section>
  )
}
