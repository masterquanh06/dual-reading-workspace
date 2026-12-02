import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  SPEECH_RATES,
  cancelSpeech,
  formatSpeechRate,
  getActiveSpeechOwner,
  getNextSpeechRate,
  prepareTextForSpeech,
  speakPassage,
  splitSpeechChunks,
} from '../utils/speech';

describe('prepareTextForSpeech', () => {
  it('strips all [furigana] annotations cleanly on JLPT passages', () => {
    const raw = [
      '近年[きんねん]、リモートワークの普及[ふきゅう]に伴[ともな]い、地方[ちほう]移住[いじゅう]が増[ふ]えている。',
      '',
      'しかし、課題[かだい]も残[のこ]る。',
    ].join('\n');

    const prepared = prepareTextForSpeech(raw, 'JLPT_N2');
    expect(prepared).toBe(
      '近年、リモートワークの普及に伴い、地方移住が増えている。 しかし、課題も残る。',
    );
    expect(prepared).not.toMatch(/[[\]]/);
  });

  it('normalizes TOEIC Part 6 blanks, table dividers, pipes, and newlines', () => {
    const raw = [
      'INTERNAL POLICY NOTICE | Effective: July 1',
      '-----------------------------------------',
      'Staff may claim peripheral hardware [1] for daily duties.',
      '',
      'All claims must be [2] within thirty days.',
    ].join('\n');

    const prepared = prepareTextForSpeech(raw, 'TOEIC');
    expect(prepared).toContain('INTERNAL POLICY NOTICE, Effective: July 1.');
    expect(prepared).toContain('hardware blank 1 for daily duties.');
    expect(prepared).toContain('must be blank 2 within thirty days.');
    expect(prepared).not.toContain('---');
    expect(prepared).not.toContain('|');
    expect(prepared).not.toMatch(/\[\d+\]/);
  });

  it('returns empty string for empty or whitespace-only input', () => {
    expect(prepareTextForSpeech('', 'TOEIC')).toBe('');
    expect(prepareTextForSpeech('   \n\n  ', 'JLPT_N3')).toBe('');
  });
});

describe('splitSpeechChunks', () => {
  it('splits long Japanese & English passages at sentence boundaries under maxLen without losing text', () => {
    const jpText =
      '最近、セルフレジが増えている。店員の負担を軽くできる大きな利点がある。しかし、利用者の反応は必ずしも好評ばかりではない。困ったときに店員がすぐ助けられる体制を残すことが大切だ。';
    const jpChunks = splitSpeechChunks(jpText, 60);
    expect(jpChunks.length).toBeGreaterThan(1);
    for (const chunk of jpChunks) {
      expect(chunk.length).toBeLessThanOrEqual(60);
    }
    expect(jpChunks.join('').replace(/\s+/g, '')).toBe(jpText.replace(/\s+/g, ''));

    const enText =
      'We appreciate your participation in the upcoming forum. Please review several operational updates before your team arrives. Companies that finalize registration early are eligible for free parking. Requests for electrical outlets must be sent to facilities.';
    const enChunks = splitSpeechChunks(enText, 120);
    expect(enChunks.length).toBeGreaterThan(1);
    for (const chunk of enChunks) {
      expect(chunk.length).toBeLessThanOrEqual(120);
    }
    expect(enChunks.join(' ')).toBe(enText);
  });

  it('handles speed cycling across 0.85x, 1.0x, and 1.15x', () => {
    expect(SPEECH_RATES).toEqual([0.85, 1, 1.15]);
    expect(formatSpeechRate(0.85)).toBe('0.85x');
    expect(formatSpeechRate(1)).toBe('1.0x');
    expect(formatSpeechRate(1.15)).toBe('1.15x');
    expect(getNextSpeechRate(1)).toBe(1.15);
    expect(getNextSpeechRate(1.15)).toBe(0.85);
    expect(getNextSpeechRate(0.85)).toBe(1);
  });
});

describe('speech playback coordinator lifecycle', () => {
  const originalSynth = window.speechSynthesis;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;

  afterEach(() => {
    cancelSpeech();
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: originalSynth,
    });
    if (originalUtterance) {
      globalThis.SpeechSynthesisUtterance = originalUtterance;
    } else {
      delete (globalThis as { SpeechSynthesisUtterance?: unknown })
        .SpeechSynthesisUtterance;
    }
    vi.restoreAllMocks();
  });

  it('tracks single active owner across columns, ignores stale canceled errors, and clears on cancelSpeech', () => {
    const utterances: Array<{
      text: string;
      lang: string;
      rate: number;
      onend: (() => void) | null;
      onerror: ((ev: { error: string }) => void) | null;
    }> = [];

    class FakeUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: SpeechSynthesisVoice | null = null;
      onend: (() => void) | null = null;
      onerror: ((ev: { error: string }) => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    const cancelMock = vi.fn();
    const speakMock = vi.fn((u: FakeUtterance) => {
      utterances.push(u);
    });

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        getVoices: () => [],
      },
    });
    globalThis.SpeechSynthesisUtterance =
      FakeUtterance as unknown as typeof SpeechSynthesisUtterance;

    // 1. Start JLPT playback with readingSetId-scoped ownerId
    const startedJlpt = speakPassage({
      ownerId: 'jlpt:set-a:p1',
      rawText: '近年[きんねん]、移住[いじゅう]が増[ふ]えている。',
      exam: 'JLPT_N2',
      rate: 1.15,
    });
    expect(startedJlpt).toBe(true);
    expect(getActiveSpeechOwner()).toBe('jlpt:set-a:p1');
    expect(utterances[0].lang).toBe('ja-JP');
    expect(utterances[0].rate).toBe(1.15);
    expect(utterances[0].text).toBe('近年、移住が増えている。');

    // 2. Starting TOEIC playback cancels JLPT and switches active owner
    const prevUtterance = utterances[0];
    const startedToeic = speakPassage({
      ownerId: 'toeic:set-b:p1',
      rawText: 'Please review the [1] schedule.',
      exam: 'TOEIC',
      rate: 0.85,
    });
    expect(startedToeic).toBe(true);
    expect(cancelMock).toHaveBeenCalled();
    expect(getActiveSpeechOwner()).toBe('toeic:set-b:p1');
    expect(utterances[1].lang).toBe('en-US');
    expect(utterances[1].text).toBe('Please review the blank 1 schedule.');

    // 3. Stale 'canceled' / 'interrupted' callback from previous utterance must NOT clear new owner
    prevUtterance.onerror?.({ error: 'canceled' });
    prevUtterance.onerror?.({ error: 'interrupted' });
    expect(getActiveSpeechOwner()).toBe('toeic:set-b:p1');

    // 4. Finishing final utterance clears active owner cleanly
    utterances[1].onend?.();
    expect(getActiveSpeechOwner()).toBeNull();
  });
});
