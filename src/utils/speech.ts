import { useSyncExternalStore } from 'react';
import type { ExamType } from '../types/reading';
import { stripFurigana } from './furigana';

export type SpeechRate = 0.85 | 1 | 1.15;

export const SPEECH_RATES: readonly SpeechRate[] = [0.85, 1, 1.15];

const RATE_LABELS: Record<SpeechRate, string> = {
  0.85: '0.85x',
  1: '1.0x',
  1.15: '1.15x',
};

export function formatSpeechRate(rate: SpeechRate): string {
  return RATE_LABELS[rate];
}

export function getNextSpeechRate(current: SpeechRate): SpeechRate {
  const idx = SPEECH_RATES.indexOf(current);
  return SPEECH_RATES[(idx + 1) % SPEECH_RATES.length];
}

/**
 * Pure text normalizer for native SpeechSynthesis:
 * strips [furigana] ruby brackets, turns Part 6 [1]..[4] blanks into spoken cues,
 * cleans table dividers/pipes, and joins lines with natural sentence pauses.
 */
export function prepareTextForSpeech(rawContent: string, exam: ExamType): string {
  if (!rawContent) return '';

  const isToeic = exam === 'TOEIC';
  let text = stripFurigana(rawContent).replace(/\r\n?/g, '\n');

  // Remove decorative ASCII horizontal rules used in schedules/notices
  text = text.replace(/[-=_]{3,}/g, (match) => {
    // Keep 3+ underscores in TOEIC fill-in-the-blank contexts as "blank"
    if (isToeic && /^_+$/.test(match)) return ' blank ';
    return '\n';
  });

  // Replace pipe separators with natural comma pauses
  text = text.replace(/\s*\|\s*/g, isToeic ? ', ' : '、');

  // Normalize numbered blanks like [1]..[4] and wide Japanese parentheses blanks
  if (isToeic) {
    text = text.replace(/\[\s*(\d+)\s*\]/g, ' blank $1 ');
    text = text.replace(/_{2,}/g, ' blank ');
  } else {
    text = text.replace(/\[\s*(\d+)\s*\]/g, ' ');
    text = text.replace(/[（(]\s*[　 ]+\s*[）)]/g, ' ');
  }

  // Normalize line breaks into smooth spoken pauses
  const lines = text
    .split('\n')
    .map((line) => line.replace(/[ \t\u3000]+/g, ' ').trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) return '';

  const joined = lines
    .map((line, idx) => {
      if (idx === lines.length - 1) return line;
      if (/[。！？.!?…,:：;、]$/.test(line)) return line;
      return `${line}${isToeic ? '.' : '。'}`;
    })
    .join(' ');

  return joined.replace(/[ \t]+/g, ' ').trim();
}

/**
 * Splits long text along sentence boundaries into short chunks (<= maxLen)
 * to avoid Chrome/Safari SpeechSynthesis silently stalling on long utterances.
 */
export function splitSpeechChunks(text: string, maxLen: number = 180): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  const limit = Math.max(40, Math.floor(maxLen));
  if (cleaned.length <= limit) return [cleaned];

  // Segment on Japanese/English sentence-ending punctuation while keeping punctuation attached
  const rawSegments =
    cleaned.match(/[^。！？.!?]+[。！？.!?]+|[^。！？.!?]+$/g) ?? [cleaned];

  const pieces: string[] = [];
  for (const rawSeg of rawSegments) {
    const seg = rawSeg.trim();
    if (!seg) continue;
    if (seg.length <= limit) {
      pieces.push(seg);
      continue;
    }

    // Fallback split for unusually long single sentences at comma/space boundaries
    let rest = seg;
    while (rest.length > limit) {
      const slice = rest.slice(0, limit);
      const breakIdx = Math.max(
        slice.lastIndexOf('、'),
        slice.lastIndexOf(', '),
        slice.lastIndexOf(' '),
      );
      const cutAt = breakIdx >= Math.floor(limit * 0.4) ? breakIdx + 1 : limit;
      const head = rest.slice(0, cutAt).trim();
      if (head) pieces.push(head);
      rest = rest.slice(cutAt).trim();
    }
    if (rest) pieces.push(rest);
  }

  // Pack short consecutive segments into chunks up to limit
  const chunks: string[] = [];
  let current = '';
  for (const piece of pieces) {
    if (!current) {
      current = piece;
    } else if (current.length + 1 + piece.length <= limit) {
      current = `${current} ${piece}`;
    } else {
      chunks.push(current);
      current = piece;
    }
  }
  if (current) chunks.push(current);

  return chunks;
}

// ==================== Singleton Speech Coordinator ====================

let activeOwnerId: string | null = null;
let sessionToken = 0;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.speechSynthesis?.speak === 'function' &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getActiveSpeechOwner(): string | null {
  return activeOwnerId;
}

export function subscribeSpeech(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Isolated hook for PassageAudioControls so TTS state never re-renders timers or sibling panes */
export function useActiveSpeechOwner(): string | null {
  return useSyncExternalStore(
    subscribeSpeech,
    getActiveSpeechOwner,
    () => null,
  );
}

export function cancelSpeech(): void {
  sessionToken += 1;
  const hadActive = activeOwnerId !== null;
  activeOwnerId = null;

  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser quirks when canceling an idle synth queue
    }
  }

  if (hadActive) {
    notifyListeners();
  }
}

function selectPreferredVoice(targetLang: 'ja-JP' | 'en-US'): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  let voices: SpeechSynthesisVoice[] = [];
  try {
    voices = window.speechSynthesis.getVoices();
  } catch {
    return null;
  }
  if (!voices || voices.length === 0) return null;

  const lowerTarget = targetLang.toLowerCase();
  const langPrefix = lowerTarget.split('-')[0];

  const exactLocal = voices.find(
    (v) => v.lang.toLowerCase() === lowerTarget && v.localService,
  );
  if (exactLocal) return exactLocal;

  const exactAny = voices.find((v) => v.lang.toLowerCase() === lowerTarget);
  if (exactAny) return exactAny;

  const prefixLocal = voices.find(
    (v) => v.lang.toLowerCase().startsWith(langPrefix) && v.localService,
  );
  if (prefixLocal) return prefixLocal;

  return (
    voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ?? null
  );
}

export interface SpeakPassageParams {
  ownerId: string;
  rawText: string;
  exam: ExamType;
  rate: SpeechRate;
}

/**
 * Speaks a passage chunk-by-chunk using native window.speechSynthesis.
 * Automatically cancels any prior speech across columns/routes first.
 */
export function speakPassage({
  ownerId,
  rawText,
  exam,
  rate,
}: SpeakPassageParams): boolean {
  if (!isSpeechSupported()) return false;

  const prepared = prepareTextForSpeech(rawText, exam);
  const chunks = splitSpeechChunks(prepared);
  if (chunks.length === 0) {
    cancelSpeech();
    return false;
  }

  // Cancel any active speech and claim a fresh monotonic session token
  cancelSpeech();
  const myToken = ++sessionToken;
  activeOwnerId = ownerId;
  notifyListeners();

  const targetLang: 'ja-JP' | 'en-US' = exam === 'TOEIC' ? 'en-US' : 'ja-JP';
  const preferredVoice = selectPreferredVoice(targetLang);

  const speakChunkAt = (index: number) => {
    if (sessionToken !== myToken) return;
    if (index >= chunks.length) {
      activeOwnerId = null;
      notifyListeners();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = targetLang;
    utterance.rate = rate;
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onend = () => {
      if (sessionToken !== myToken) return;
      speakChunkAt(index + 1);
    };

    utterance.onerror = (event) => {
      if (sessionToken !== myToken) return;
      const errCode = event?.error;
      // Ignore benign cancellation/interruption events silently
      if (errCode === 'canceled' || errCode === 'interrupted') {
        activeOwnerId = null;
        notifyListeners();
        return;
      }
      activeOwnerId = null;
      notifyListeners();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      if (sessionToken === myToken) {
        activeOwnerId = null;
        notifyListeners();
      }
    }
  };

  speakChunkAt(0);
  return true;
}
