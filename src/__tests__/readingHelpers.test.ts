import { describe, expect, it } from 'vitest';
import type { HighlightRange, QuestionItem } from '../types/reading';
import {
  PACE_WARNING_THRESHOLD_SEC,
  buildAnnotatedRuns,
  calculatePaceSec,
  calculateScore,
  formatSeconds,
  splitTextWithHighlights,
} from '../utils/readingHelpers';

const SAMPLE_QUESTIONS: QuestionItem[] = [
  {
    id: 'q1',
    prompt: 'Question 1',
    options: ['A', 'B', 'C', 'D'],
    answerIndex: 1,
    explanation: 'B is correct.',
  },
  {
    id: 'q2',
    prompt: 'Question 2',
    options: ['A', 'B', 'C', 'D'],
    answerIndex: 3,
    explanation: 'D is correct.',
  },
  {
    id: 'q3',
    prompt: 'Question 3',
    options: ['A', 'B', 'C', 'D'],
    answerIndex: 0,
    explanation: 'A is correct.',
  },
];

describe('calculateScore', () => {
  it('computes 0%, partial, and 100% scores accurately', () => {
    expect(calculateScore(SAMPLE_QUESTIONS, {})).toEqual({
      correct: 0,
      total: 3,
      answered: 0,
      percentage: 0,
    });

    expect(calculateScore(SAMPLE_QUESTIONS, { q1: 1, q2: 0 })).toEqual({
      correct: 1,
      total: 3,
      answered: 2,
      percentage: 33,
    });

    expect(calculateScore(SAMPLE_QUESTIONS, { q1: 1, q2: 3, q3: 0 })).toEqual({
      correct: 3,
      total: 3,
      answered: 3,
      percentage: 100,
    });
  });

  it('handles empty question lists and out-of-range answers safely', () => {
    expect(calculateScore([], { q1: 0 })).toEqual({
      correct: 0,
      total: 0,
      answered: 0,
      percentage: 0,
    });

    expect(
      calculateScore(SAMPLE_QUESTIONS, { q1: -1, q2: 99, q3: 0 }),
    ).toEqual({
      correct: 1,
      total: 3,
      answered: 1,
      percentage: 33,
    });
  });
});

describe('formatSeconds', () => {
  it('formats standard and >= 60 minute durations into mm:ss', () => {
    expect(formatSeconds(0)).toBe('00:00');
    expect(formatSeconds(5)).toBe('00:05');
    expect(formatSeconds(59)).toBe('00:59');
    expect(formatSeconds(60)).toBe('01:00');
    expect(formatSeconds(65)).toBe('01:05');
    expect(formatSeconds(420)).toBe('07:00');
    expect(formatSeconds(3661)).toBe('61:01');
  });

  it('handles negative, fractional, NaN, and Infinity values safely', () => {
    expect(formatSeconds(59.9)).toBe('00:59');
    expect(formatSeconds(-12)).toBe('00:00');
    expect(formatSeconds(Number.NaN)).toBe('00:00');
    expect(formatSeconds(Number.POSITIVE_INFINITY)).toBe('00:00');
  });
});

describe('splitTextWithHighlights', () => {
  it('handles empty text and empty ranges', () => {
    expect(splitTextWithHighlights('', [])).toEqual([]);
    expect(splitTextWithHighlights('Hello world', [])).toEqual([
      { text: 'Hello world', highlighted: false, highlightIds: [] },
    ]);
  });

  it('splits single and multiple unsorted ranges cleanly', () => {
    const ranges: HighlightRange[] = [
      { id: 'r2', passageId: 'p1', start: 6, end: 11 },
      { id: 'r1', passageId: 'p1', start: 0, end: 5 },
    ];
    const segments = splitTextWithHighlights('Hello world!', ranges);
    expect(segments).toEqual([
      { text: 'Hello', highlighted: true, highlightIds: ['r1'] },
      { text: ' ', highlighted: false, highlightIds: [] },
      { text: 'world', highlighted: true, highlightIds: ['r2'] },
      { text: '!', highlighted: false, highlightIds: [] },
    ]);
    expect(segments.map((s) => s.text).join('')).toBe('Hello world!');
  });

  it('merges overlapping and adjacent ranges and ignores invalid/out-of-bounds ranges', () => {
    const text = '0123456789';
    const ranges: HighlightRange[] = [
      { id: 'bad-inv', passageId: 'p1', start: 7, end: 3 },
      { id: 'bad-nan', passageId: 'p1', start: Number.NaN, end: 5 },
      { id: 'a', passageId: 'p1', start: -5, end: 4 },
      { id: 'b', passageId: 'p1', start: 2, end: 6 },
      { id: 'c', passageId: 'p1', start: 6, end: 8 },
      { id: 'oob', passageId: 'p1', start: 9, end: 50 },
    ];
    const segments = splitTextWithHighlights(text, ranges);
    expect(segments).toEqual([
      { text: '01234567', highlighted: true, highlightIds: ['a', 'b', 'c'] },
      { text: '8', highlighted: false, highlightIds: [] },
      { text: '9', highlighted: true, highlightIds: ['oob'] },
    ]);
    expect(segments.map((s) => s.text).join('')).toBe(text);
  });
});

describe('buildAnnotatedRuns', () => {
  it('aligns base-text highlight offsets across kanji ruby tokens without breaking readings', () => {
    // Base text: "日本の地方へ" (indices: 日0 本1 の2 地3 方4 へ5)
    const runs = buildAnnotatedRuns('日本[にほん]の地方[ちほう]へ', [
      { id: 'h1', passageId: 'p1', start: 2, end: 5 },
    ]);

    expect(runs).toEqual([
      { text: '日本', reading: 'にほん', highlighted: false, highlightIds: [] },
      { text: 'の', highlighted: true, highlightIds: ['h1'] },
      { text: '地方', reading: 'ちほう', highlighted: true, highlightIds: ['h1'] },
      { text: 'へ', highlighted: false, highlightIds: [] },
    ]);
  });
});

describe('calculatePaceSec', () => {
  it('computes rounded average seconds per question accurately', () => {
    expect(calculatePaceSec(200, 10)).toBe(20);
    expect(calculatePaceSec(205, 10)).toBe(21);
    expect(calculatePaceSec(125, 4)).toBe(31);
    expect(calculatePaceSec(150, 5)).toBe(30);
  });

  it('returns 0 safely for non-positive question counts or invalid elapsed values', () => {
    expect(calculatePaceSec(120, 0)).toBe(0);
    expect(calculatePaceSec(120, -4)).toBe(0);
    expect(calculatePaceSec(0, 10)).toBe(0);
    expect(calculatePaceSec(-30, 5)).toBe(0);
    expect(calculatePaceSec(Number.NaN, 5)).toBe(0);
    expect(calculatePaceSec(Number.POSITIVE_INFINITY, 5)).toBe(0);
    expect(calculatePaceSec(120, Number.NaN)).toBe(0);
  });

  it('exposes real-exam pace warning thresholds for Part 5 and Part 6', () => {
    expect(PACE_WARNING_THRESHOLD_SEC.part5).toBe(20);
    expect(PACE_WARNING_THRESHOLD_SEC.part6).toBe(30);
    expect(PACE_WARNING_THRESHOLD_SEC.part7).toBeGreaterThan(PACE_WARNING_THRESHOLD_SEC.part6);
  });
});
