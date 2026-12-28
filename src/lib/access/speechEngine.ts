// ============================================================
// MITRA ACCESS — Fast Natural Text-to-Speech & Optional STT
// Instant First-Sentence Streaming Playback • Crisp 1.12x Pace
// ============================================================

export type TtsPlaybackState = 'idle' | 'speaking' | 'paused'

export interface TtsStateSnapshot {
  state: TtsPlaybackState
  rate: number
  volume: number
  autoSpeak: boolean
  lastSpokenText: string
  error: string | null
}

const PREFERRED_VOICE_PATTERNS = [
  /samantha/i,
  /karen/i,
  /daniel/i,
  /ava/i,
  /google us english/i,
  /google uk english/i,
  /aria/i,
  /jenny/i,
  /natural/i,
]

export class MitraSpeechSynthesizer {
  private state: TtsPlaybackState = 'idle'
  private rate = 1.12 // Crisp, natural conversational speed (never sluggish)
  private volume = 0.95
  private autoSpeak = true
  private lastSpokenText = ''
  private error: string | null = null
  private onStateChange?: (snapshot: TtsStateSnapshot) => void
  private cachedVoices: SpeechSynthesisVoice[] = []

  constructor(onStateChange?: (snapshot: TtsStateSnapshot) => void) {
    this.onStateChange = onStateChange
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.cachedVoices = window.speechSynthesis.getVoices()
      window.speechSynthesis.onvoiceschanged = () => {
        this.cachedVoices = window.speechSynthesis.getVoices()
      }
    }
  }

  private emit(): void {
    this.onStateChange?.(this.getSnapshot())
  }

  public getSnapshot(): TtsStateSnapshot {
    return {
      state: this.state,
      rate: this.rate,
      volume: this.volume,
      autoSpeak: this.autoSpeak,
      lastSpokenText: this.lastSpokenText,
      error: this.error,
    }
  }

  public setAutoSpeak(enabled: boolean): void {
    this.autoSpeak = enabled
    if (!enabled) this.stop()
    this.emit()
  }

  public setRate(rate: number): void {
    this.rate = Math.max(0.85, Math.min(1.5, rate))
    this.emit()
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume))
    this.emit()
  }

  private pickBestVoice(langTag: string): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
    const voices = this.cachedVoices.length ? this.cachedVoices : window.speechSynthesis.getVoices()
    const langPrefix = langTag.split('-')[0].toLowerCase()
    const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix))
    const pool = matching.length > 0 ? matching : voices

    for (const pattern of PREFERRED_VOICE_PATTERNS) {
      const found = pool.find((v) => pattern.test(v.name))
      if (found) return found
    }
    return pool.find((v) => v.localService) || pool[0] || null
  }

  /**
   * Speaks text immediately (interrupting any older speech).
   */
  public speak(text: string, langTag = 'en-US'): void {
    const clean = text.replace(/[*#_`]/g, '').trim()
    if (!clean) return
    this.lastSpokenText = clean

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.error = 'Speech synthesis is not supported in this browser.'
      this.emit()
      return
    }

    try {
      window.speechSynthesis.cancel()
      this.enqueueUtterance(clean, langTag)
    } catch {
      this.error = 'Unable to start voice playback.'
      this.state = 'idle'
      this.emit()
    }
  }

  /**
   * Queues a sentence chunk during streaming so Mitra starts speaking
   * as soon as the first sentence arrives (~800ms) instead of waiting for the full reply.
   */
  public enqueueStreamSentence(sentence: string, langTag = 'en-US'): void {
    if (!this.autoSpeak) return
    const clean = sentence.replace(/[*#_`]/g, '').trim()
    if (!clean) return
    this.lastSpokenText = `${this.lastSpokenText} ${clean}`.trim()
    this.enqueueUtterance(clean, langTag)
  }

  private enqueueUtterance(clean: string, langTag: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    const utter = new SpeechSynthesisUtterance(clean)
    utter.lang = langTag
    utter.rate = this.rate
    utter.volume = this.volume
    utter.pitch = 1.02

    const voice = this.pickBestVoice(langTag)
    if (voice) utter.voice = voice

    utter.onstart = () => {
      this.state = 'speaking'
      this.error = null
      this.emit()
    }
    utter.onend = () => {
      if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
        this.state = 'idle'
        this.emit()
      }
    }
    utter.onerror = () => {
      this.state = 'idle'
      this.emit()
    }

    this.state = 'speaking'
    this.emit()
    window.speechSynthesis.speak(utter)
  }

  public replayLast(langTag = 'en-US'): void {
    if (this.lastSpokenText) {
      this.speak(this.lastSpokenText, langTag)
    }
  }

  public stop(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    this.state = 'idle'
    this.emit()
  }

  public destroy(): void {
    this.stop()
  }
}
