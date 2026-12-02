import type {
  AutoNoteEntry,
  ConflictStrategy,
  ExamFilter,
  ExamType,
  QuestionItem,
  ReadingSet,
  StudyKeyPoint,
  StudyKeyPointCategory,
  StudySection,
} from '../types/reading';
import { parseFurigana } from './furigana';
import { inferReadingSection } from './importValidator';

export interface MergeAutoNotesResult {
  merged: AutoNoteEntry[];
  addedCount: number;
  updatedCount: number;
  skippedCount: number;
}

const MAX_FALLBACK_TERM_BASE_CHARS = 84;
const MAX_FALLBACK_MEANING_CHARS = 220;

export function makeAutoNoteId(
  readingSetId: string,
  questionId: string,
  term: string,
): string {
  return `${readingSetId}::${questionId}::${term.trim()}`;
}

function matchesExamFilter(exam: ExamType, filter: ExamFilter): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'TOEIC') return exam === 'TOEIC';
  return exam.startsWith('JLPT_');
}

function truncatePlainText(text: string, maxChars: number): string {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(' ');
  const cutoff = lastSpace >= Math.floor(maxChars * 0.6) ? lastSpace : maxChars;
  return `${sliced.slice(0, cutoff).trimEnd()}…`;
}

/**
 * Truncates JLPT text along parsed FuriganaToken boundaries so kanji[kana] notation
 * is never broken mid-bracket.
 */
function truncateTermSafely(
  rawTerm: string,
  exam: ExamType,
  maxBaseChars = MAX_FALLBACK_TERM_BASE_CHARS,
): string {
  const trimmed = rawTerm.trim();
  if (exam === 'TOEIC') {
    return truncatePlainText(trimmed, maxBaseChars);
  }

  const tokens = parseFurigana(trimmed);
  let totalBase = 0;
  for (const t of tokens) totalBase += t.text.length;
  if (totalBase <= maxBaseChars) return trimmed;

  let acc = '';
  let baseCount = 0;
  for (const token of tokens) {
    if (token.reading !== undefined) {
      if (baseCount + token.text.length > maxBaseChars) break;
      acc += `${token.text}[${token.reading}]`;
      baseCount += token.text.length;
    } else {
      const remaining = maxBaseChars - baseCount;
      if (remaining <= 0) break;
      if (token.text.length <= remaining) {
        acc += token.text;
        baseCount += token.text.length;
      } else {
        acc += token.text.slice(0, remaining);
        baseCount += remaining;
        break;
      }
    }
  }
  return `${acc.trimEnd()}…`;
}

function splitExplanation(rawExplanation: string): {
  meaning: string;
  note?: string;
} {
  const normalized = rawExplanation.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return { meaning: 'Xem lại giải thích chi tiết trong bài.' };
  }

  // Split secondary trap commentary ("Bẫy..." / "Cặp bẫy...") into the optional note box
  const trapMatch = /\.\s+(?=(?:Cặp\s+)?Bẫy\b)/i.exec(normalized);
  if (trapMatch && trapMatch.index > 16) {
    const mainPart = normalized.slice(0, trapMatch.index + 1).trim();
    const trapPart = normalized.slice(trapMatch.index + trapMatch[0].length).trim();
    return {
      meaning: truncatePlainText(mainPart, MAX_FALLBACK_MEANING_CHARS),
      ...(trapPart ? { note: truncatePlainText(trapPart, MAX_FALLBACK_MEANING_CHARS) } : {}),
    };
  }

  return {
    meaning: truncatePlainText(normalized, MAX_FALLBACK_MEANING_CHARS),
  };
}

function inferFallbackCategory(
  section: StudySection,
  explanation: string,
): StudyKeyPointCategory {
  const lower = explanation.trim().toLowerCase();
  if (section === 'dokkai' || section === 'part7') {
    if (
      lower.includes('bẫy') ||
      lower.includes('paraphrase') ||
      lower.includes('trái ngược')
    ) {
      return 'trap';
    }
    if (lower.includes('cấu trúc') || lower.includes('ngữ pháp')) {
      return 'grammar';
    }
    return 'vocab';
  }

  if (section === 'bunpou') {
    return lower.startsWith('cặp bẫy') || lower.startsWith('bẫy')
      ? 'trap'
      : 'grammar';
  }

  // part5 & part6
  if (lower.startsWith('bẫy') || lower.startsWith('cặp bẫy')) {
    return 'trap';
  }
  if (lower.includes('collocation') || lower.includes('từ vựng')) {
    return 'vocab';
  }
  return 'grammar';
}

function buildFallbackKeyPoint(
  readingSet: ReadingSet,
  question: QuestionItem,
): StudyKeyPoint {
  const section = inferReadingSection(readingSet);
  const answerText = question.options[question.answerIndex] ?? question.prompt;
  const term = truncateTermSafely(answerText, readingSet.exam);
  const { meaning, note } = splitExplanation(question.explanation);
  const category = inferFallbackCategory(section, question.explanation);

  return {
    id: `fallback::${readingSet.id}::${question.id}`,
    term,
    meaning,
    category,
    ...(note ? { note } : {}),
    questionId: question.id,
  };
}

/**
 * Returns explicit set keyPoints when declared; otherwise derives deterministic,
 * spoiler-clean fallback key points from each question's correct answer & explanation.
 */
export function getSetKeyPoints(readingSet: ReadingSet): StudyKeyPoint[] {
  if (readingSet.keyPoints && readingSet.keyPoints.length > 0) {
    return [...readingSet.keyPoints];
  }
  return readingSet.questions.map((question) =>
    buildFallbackKeyPoint(readingSet, question),
  );
}

/**
 * Captures deterministic Auto-Notes on submission for every answered-wrong question.
 * Prioritizes keyPoints linked to question.id, falling back to the question's own
 * answer/explanation. Deduplicates by `${readingSet.id}::${questionId}::${term}`
 * and increments missCount + updates lastMissedAt on repeated misses.
 */
export function captureAutoNotes(
  readingSet: ReadingSet,
  userAnswers: Record<string, number>,
  existingNotes: AutoNoteEntry[],
  nowMs: number,
  uncertainIds?: ReadonlySet<string>,
): AutoNoteEntry[] {
  const section = inferReadingSection(readingSet);
  const explicitKeyPoints = readingSet.keyPoints ?? [];

  let next: AutoNoteEntry[] | null = null;
  let indexById: Map<string, number> | null = null;

  for (const question of readingSet.questions) {
    const chosen = userAnswers[question.id];
    const isAnswered =
      typeof chosen === 'number' &&
      Number.isInteger(chosen) &&
      chosen >= 0 &&
      chosen < question.options.length;
    const isUncertain = Boolean(uncertainIds?.has(question.id));
    const isWrong = isAnswered && chosen !== question.answerIndex;

    if (!isWrong && !isUncertain) continue;

    const matchedKeyPoints = explicitKeyPoints.filter(
      (kp) => kp.questionId === question.id,
    );
    const pointsToCapture =
      matchedKeyPoints.length > 0
        ? matchedKeyPoints
        : [buildFallbackKeyPoint(readingSet, question)];

    if (next === null) {
      next = [...existingNotes];
      indexById = new Map<string, number>();
      next.forEach((entry, idx) => indexById!.set(entry.id, idx));
    }

    for (const kp of pointsToCapture) {
      const trimmedTerm = kp.term.trim();
      const id = makeAutoNoteId(readingSet.id, question.id, trimmedTerm);
      const existingIdx = indexById!.get(id);

      if (existingIdx !== undefined) {
        const prev = next[existingIdx];
        next[existingIdx] = {
          id: prev.id,
          exam: readingSet.exam,
          section,
          readingSetId: readingSet.id,
          readingSetTitle: readingSet.title,
          questionId: question.id,
          term: trimmedTerm,
          meaning: kp.meaning,
          category: kp.category,
          ...(kp.note ? { note: kp.note } : {}),
          missCount: prev.missCount + 1,
          lastMissedAt: nowMs,
        };
      } else {
        const created: AutoNoteEntry = {
          id,
          exam: readingSet.exam,
          section,
          readingSetId: readingSet.id,
          readingSetTitle: readingSet.title,
          questionId: question.id,
          term: trimmedTerm,
          meaning: kp.meaning,
          category: kp.category,
          ...(kp.note ? { note: kp.note } : {}),
          missCount: 1,
          lastMissedAt: nowMs,
        };
        indexById!.set(id, next.length);
        next.push(created);
      }
    }
  }

  return next ?? existingNotes;
}

/**
 * Merges Auto-Note entries when restoring a WorkspaceBackupPayload .json file.
 * Pure & non-mutating.
 */
export function mergeAutoNotes(
  existing: AutoNoteEntry[],
  incoming: AutoNoteEntry[],
  strategy: ConflictStrategy,
): MergeAutoNotesResult {
  const merged = [...existing];
  const indexById = new Map<string, number>();
  merged.forEach((entry, idx) => indexById.set(entry.id, idx));

  let addedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (const candidate of incoming) {
    const existingIdx = indexById.get(candidate.id);
    if (existingIdx === undefined) {
      indexById.set(candidate.id, merged.length);
      merged.push(candidate);
      addedCount += 1;
    } else if (strategy === 'overwrite') {
      merged[existingIdx] = candidate;
      updatedCount += 1;
    } else {
      skippedCount += 1;
    }
  }

  return { merged, addedCount, updatedCount, skippedCount };
}

/**
 * Filters Auto-Notes by exam group and orders by highest missCount first,
 * then most recently missed (lastMissedAt descending).
 */
export function filterAndSortAutoNotes(
  notes: AutoNoteEntry[],
  examFilter: ExamFilter = 'ALL',
): AutoNoteEntry[] {
  return notes
    .filter((entry) => matchesExamFilter(entry.exam, examFilter))
    .sort(
      (a, b) =>
        b.missCount - a.missCount ||
        b.lastMissedAt - a.lastMissedAt ||
        a.id.localeCompare(b.id),
    );
}
