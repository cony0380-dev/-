import type { SpeechSpeed } from '../types/curriculum';

let currentAudio: HTMLAudioElement | null = null;
let currentAbort: AbortController | null = null;
let fallbackTimer: number | null = null;
const ttsBlobUrlCache = new Map<string, string>();
const MAX_CLIENT_TTS_CACHE = 80;

export interface PlayOptions {
  text: string;
  audioUrl?: string;
  rate?: SpeechSpeed;
  voice?: 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';
  onStart?: () => void;
  onEnd?: () => void;
}

function getCachedBlobUrl(key: string): string | undefined {
  const hit = ttsBlobUrlCache.get(key);
  if (!hit) return undefined;
  ttsBlobUrlCache.delete(key);
  ttsBlobUrlCache.set(key, hit);
  return hit;
}

function setCachedBlobUrl(key: string, url: string): void {
  if (ttsBlobUrlCache.has(key)) ttsBlobUrlCache.delete(key);
  ttsBlobUrlCache.set(key, url);
  if (ttsBlobUrlCache.size > MAX_CLIENT_TTS_CACHE) {
    const oldestKey = ttsBlobUrlCache.keys().next().value;
    if (oldestKey !== undefined) {
      const oldUrl = ttsBlobUrlCache.get(oldestKey);
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      ttsBlobUrlCache.delete(oldestKey);
    }
  }
}

export function stopSpeaking(): void {
  if (currentAbort) {
    currentAbort.abort();
    currentAbort = null;
  }
  if (fallbackTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

function playAudioElement(
  url: string,
  rate: SpeechSpeed,
  fallbackText: string,
  onEnd?: () => void
): void {
  if (typeof Audio === 'undefined') {
    speakWithSynthesis(fallbackText, rate, onEnd);
    return;
  }
  const audio = new Audio(url);
  audio.playbackRate = rate;
  currentAudio = audio;
  audio.onended = () => {
    if (currentAudio === audio) currentAudio = null;
    onEnd?.();
  };
  audio.onerror = () => {
    if (currentAudio === audio) currentAudio = null;
    speakWithSynthesis(fallbackText, rate, onEnd);
  };
  audio.play().catch(() => {
    if (currentAudio === audio) currentAudio = null;
    speakWithSynthesis(fallbackText, rate, onEnd);
  });
}

export function speakTaiwanMandarin({
  text,
  audioUrl,
  rate = 1.0,
  voice = 'Kore',
  onStart,
  onEnd,
}: PlayOptions): void {
  stopSpeaking();
  const cleanText = text.trim();
  if (!cleanText) {
    onEnd?.();
    return;
  }
  onStart?.();

  if (audioUrl) {
    playAudioElement(audioUrl, rate, cleanText, onEnd);
    return;
  }

  const cacheKey = `${voice}::${cleanText}`;
  const cachedUrl = getCachedBlobUrl(cacheKey);
  if (cachedUrl) {
    playAudioElement(cachedUrl, rate, cleanText, onEnd);
    return;
  }

  // Offline or SSR: immediately fall back to browser zh-TW voice
  if (
    typeof window === 'undefined' ||
    (typeof navigator !== 'undefined' && navigator.onLine === false)
  ) {
    speakWithSynthesis(cleanText, rate, onEnd);
    return;
  }

  const controller = new AbortController();
  currentAbort = controller;

  void fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: cleanText.slice(0, 300), voice }),
    signal: controller.signal,
  })
    .then(async (res) => {
      if (currentAbort !== controller) return;
      if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
      const contentType = res.headers.get('content-type') ?? '';
      if (!contentType.startsWith('audio/')) {
        throw new Error('Unexpected TTS content type');
      }
      const blob = await res.blob();
      if (currentAbort !== controller) return;
      if (blob.size === 0) throw new Error('Empty TTS audio');
      const objectUrl = URL.createObjectURL(blob);
      setCachedBlobUrl(cacheKey, objectUrl);
      currentAbort = null;
      playAudioElement(objectUrl, rate, cleanText, onEnd);
    })
    .catch((err) => {
      if (controller.signal.aborted || (err instanceof Error && err.name === 'AbortError')) {
        return;
      }
      if (currentAbort === controller) currentAbort = null;
      speakWithSynthesis(cleanText, rate, onEnd);
    });
}

function speakWithSynthesis(text: string, rate: SpeechSpeed, onEnd?: () => void): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    fallbackTimer = globalThis.setTimeout(() => {
      fallbackTimer = null;
      onEnd?.();
    }, 900) as unknown as number;
    return;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-TW';
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const twVoice =
      voices.find((v) => v.lang.toLowerCase() === 'zh-tw') ??
      voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (twVoice) utterance.voice = twVoice;

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      onEnd?.();
    };

    utterance.onend = finish;
    utterance.onerror = finish;

    const safetyMs = Math.min(4500, Math.max(950, text.length * (rate < 1 ? 240 : 170)));
    fallbackTimer = window.setTimeout(finish, safetyMs);

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playFeedbackTone(kind: 'correct' | 'wrong'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes =
      kind === 'correct'
        ? [
            { freq: 523.25, start: 0, dur: 0.14, gain: 0.14 },
            { freq: 659.25, start: 0.1, dur: 0.16, gain: 0.14 },
            { freq: 783.99, start: 0.2, dur: 0.24, gain: 0.12 },
          ]
        : [
            { freq: 277.18, start: 0, dur: 0.14, gain: 0.12 },
            { freq: 220.0, start: 0.14, dur: 0.24, gain: 0.12 },
          ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'correct' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gain.gain.setValueAtTime(0.0001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.03);
    }
  } catch {
    // Ignore errors
  }
}

export const playSpeech = speakTaiwanMandarin;
