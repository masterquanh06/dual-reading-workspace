import type {
  ExamFilter,
  ExamType,
  MistakeBankEntry,
  ReadingSet,
} from '../types/reading';

export const DAY_MS = 24 * 60 * 60 * 1000;

export const SRS_INTERVALS_DAYS = [1, 3, 7, 14, 30] as const;

export function makeMistakeId(readingSetId: string, questionId: string): string {
  return `${readingSetId}::${questionId}`;
}

function matchesExamFilter(exam: ExamType, filter: ExamFilter): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'TOEIC') return exam === 'TOEIC';
  return exam.startsWith('JLPT_');
}

/**
 * Captures every answered-wrong question and any question flagged in `uncertainIds`
 * into the Mistake Bank. Re-capturing resets its SRS progress and makes it immediately due.
 */
export function captureMistakes(
  readingSet: ReadingSet,
  userAnswers: Record<string, number>,
  existingEntries: MistakeBankEntry[],
  nowMs: number,
  uncertainIds?: ReadonlySet<string>,
): MistakeBankEntry[] {
  const next = [...existingEntries];
  const indexById = new Map<string, number>();
  next.forEach((entry, idx) => indexById.set(entry.id, idx));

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

    const id = makeMistakeId(readingSet.id, question.id);
    const updatedEntry: MistakeBankEntry = {
      id,
      readingSetId: readingSet.id,
      questionId: question.id,
      exam: readingSet.exam,
      chosenIndex: isAnswered ? chosen : question.answerIndex,
      correctIndex: question.answerIndex,
      capturedAt: nowMs,
      intervalDays: SRS_INTERVALS_DAYS[0],
      repetitions: 0,
      nextReviewAt: nowMs,
    };

    const existingIdx = indexById.get(id);
    if (existingIdx !== undefined) {
      next[existingIdx] = updatedEntry;
    } else {
      indexById.set(id, next.length);
      next.push(updatedEntry);
    }
  }

  return next;
}

/**
 * Advances or resets an SRS entry deterministically using caller-supplied nowMs.
 * Correct ladder: 1 -> 3 -> 7 -> 14 -> 30 days. Incorrect: repetitions=0, intervalDays=1.
 */
export function applyReviewResult(
  entry: MistakeBankEntry,
  isCorrect: boolean,
  nowMs: number,
): MistakeBankEntry {
  if (!isCorrect) {
    return {
      ...entry,
      repetitions: 0,
      intervalDays: SRS_INTERVALS_DAYS[0],
      lastReviewedAt: nowMs,
      nextReviewAt: nowMs + SRS_INTERVALS_DAYS[0] * DAY_MS,
    };
  }

  const nextRepetitions = entry.repetitions + 1;
  const ladderIndex = Math.min(nextRepetitions - 1, SRS_INTERVALS_DAYS.length - 1);
  const nextIntervalDays = SRS_INTERVALS_DAYS[ladderIndex];

  return {
    ...entry,
    repetitions: nextRepetitions,
    intervalDays: nextIntervalDays,
    lastReviewedAt: nowMs,
    nextReviewAt: nowMs + nextIntervalDays * DAY_MS,
  };
}

export function getDueMistakes(
  entries: MistakeBankEntry[],
  nowMs: number,
  examFilter: ExamFilter = 'ALL',
): MistakeBankEntry[] {
  return entries
    .filter(
      (entry) =>
        entry.nextReviewAt <= nowMs && matchesExamFilter(entry.exam, examFilter),
    )
    .sort(
      (a, b) => a.nextReviewAt - b.nextReviewAt || a.capturedAt - b.capturedAt,
    );
}
