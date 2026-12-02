import type { HighlightRange, QuestionItem, StudySection } from '../types/reading';
import { parseFurigana } from './furigana';

export const PACE_WARNING_THRESHOLD_SEC: Record<StudySection, number> = {
  part5: 20,
  part6: 30,
  part7: 60,
  bunpou: 45,
  dokkai: 120,
};

export interface ScoreResult {
  correct: number;
  total: number;
  answered: number;
  percentage: number;
}

export interface TextSegment {
  text: string;
  highlighted: boolean;
  highlightIds: string[];
}

export interface AnnotatedRun {
  text: string;
  reading?: string;
  highlighted: boolean;
  highlightIds: string[];
}

interface NormalizedInterval {
  start: number;
  end: number;
  ids: string[];
}

export function calculateScore(
  questions: QuestionItem[],
  userAnswers: Record<string, number>,
): ScoreResult {
  const total = questions.length;
  let answered = 0;
  let correct = 0;

  for (const question of questions) {
    const chosen = userAnswers[question.id];
    if (
      typeof chosen === 'number' &&
      Number.isInteger(chosen) &&
      chosen >= 0 &&
      chosen < question.options.length
    ) {
      answered += 1;
      if (chosen === question.answerIndex) {
        correct += 1;
      }
    }
  }

  const percentage = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { correct, total, answered, percentage };
}

export function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const whole = Math.floor(sec);
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function calculatePaceSec(elapsedSec: number, questionCount: number): number {
  if (
    !Number.isFinite(elapsedSec) ||
    elapsedSec <= 0 ||
    !Number.isFinite(questionCount) ||
    questionCount <= 0
  ) {
    return 0;
  }
  return Math.round(elapsedSec / questionCount);
}

function normalizeIntervals(
  textLength: number,
  ranges: HighlightRange[],
): NormalizedInterval[] {
  if (textLength <= 0 || ranges.length === 0) return [];

  const valid = ranges
    .filter(
      (r) =>
        Number.isFinite(r.start) &&
        Number.isFinite(r.end) &&
        r.end > r.start,
    )
    .map((r) => ({
      start: Math.max(0, Math.min(textLength, Math.floor(r.start))),
      end: Math.max(0, Math.min(textLength, Math.floor(r.end))),
      id: r.id,
    }))
    .filter((r) => r.end > r.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const merged: NormalizedInterval[] = [];
  for (const item of valid) {
    const last = merged[merged.length - 1];
    if (last && item.start <= last.end) {
      last.end = Math.max(last.end, item.end);
      if (!last.ids.includes(item.id)) {
        last.ids.push(item.id);
      }
    } else {
      merged.push({ start: item.start, end: item.end, ids: [item.id] });
    }
  }

  return merged;
}

export function splitTextWithHighlights(
  text: string,
  ranges: HighlightRange[],
): TextSegment[] {
  if (!text) return [];

  const intervals = normalizeIntervals(text.length, ranges);
  if (intervals.length === 0) {
    return [{ text, highlighted: false, highlightIds: [] }];
  }

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const interval of intervals) {
    if (interval.start > cursor) {
      segments.push({
        text: text.slice(cursor, interval.start),
        highlighted: false,
        highlightIds: [],
      });
    }
    segments.push({
      text: text.slice(interval.start, interval.end),
      highlighted: true,
      highlightIds: [...interval.ids],
    });
    cursor = interval.end;
  }

  if (cursor < text.length) {
    segments.push({
      text: text.slice(cursor),
      highlighted: false,
      highlightIds: [],
    });
  }

  return segments;
}

/**
 * Combines Furigana tokens with base-text HighlightRanges without breaking <ruby> units
 * and without using dangerouslySetInnerHTML.
 */
export function buildAnnotatedRuns(
  rawContent: string,
  ranges: HighlightRange[],
): AnnotatedRun[] {
  const tokens = parseFurigana(rawContent);
  if (tokens.length === 0) return [];

  const baseLength = tokens.reduce((sum, token) => sum + token.text.length, 0);
  const intervals = normalizeIntervals(baseLength, ranges);
  const runs: AnnotatedRun[] = [];
  let cursor = 0;

  for (const token of tokens) {
    const tokenStart = cursor;
    const tokenEnd = cursor + token.text.length;
    cursor = tokenEnd;

    if (token.reading === undefined) {
      const localRanges: HighlightRange[] = intervals
        .filter((iv) => iv.end > tokenStart && iv.start < tokenEnd)
        .flatMap((iv) =>
          iv.ids.map((id) => ({
            id,
            passageId: '',
            start: Math.max(0, iv.start - tokenStart),
            end: Math.min(token.text.length, iv.end - tokenStart),
          })),
        );

      for (const seg of splitTextWithHighlights(token.text, localRanges)) {
        runs.push({
          text: seg.text,
          highlighted: seg.highlighted,
          highlightIds: seg.highlightIds,
        });
      }
    } else {
      const overlappingIds = intervals
        .filter((iv) => iv.end > tokenStart && iv.start < tokenEnd)
        .flatMap((iv) => iv.ids);

      runs.push({
        text: token.text,
        reading: token.reading,
        highlighted: overlappingIds.length > 0,
        highlightIds: Array.from(new Set(overlappingIds)),
      });
    }
  }

  return runs;
}
