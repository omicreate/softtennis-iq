export interface VoiceOption {
  id: string
  label: string
}

export interface CurrentQuestionPayload {
  wk: string
  question: {
    id: string
    title: string
    options: VoiceOption[]
  }
  followups: {
    region: {
      title: string
      options: VoiceOption[]
    }
    free_worry: {
      title: string
      maxLen: number
    }
  }
}

export function cleanVoiceText(raw: string): string {
  return raw.replace(/[\u0000-\u001F\u007F<>]/g, '').trim()
}

export function validateFreeText(
  raw: string,
  maxLen = 40,
): { ok: true; t: string } | { ok: false; error: string } {
  const cleaned = cleanVoiceText(raw)
  const len = [...cleaned].length
  if (len < 1) return { ok: false, error: '1文字以上入力してください' }
  if (len > maxLen) return { ok: false, error: `${maxLen}字以内で入力してください` }
  if (/^[=+\-@]/.test(cleaned)) {
    return { ok: false, error: '先頭に記号（= + - @）は使えません' }
  }
  return { ok: true, t: cleaned }
}
