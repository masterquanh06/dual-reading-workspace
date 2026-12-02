import { describe, expect, it } from 'vitest';
import type { MistakeBankEntry, ReadingSet } from '../types/reading';
import {
  DAY_MS,
  SRS_INTERVALS_DAYS,
  applyReviewResult,
  captureMistakes,
  getDueMistakes,
} from '../utils/srs';

const SAMPLE_SET: ReadingSet = {
  id: 'jlpt-test-set',
  exam: 'JLPT_N2',
  title: 'Test JLPT Set',
  targetTimeSec: 300,
  passages: [{ id: 'p1', label: '本文', content: 'テスト本文' }],
  questions: [
    {
      id: 'q1',
      prompt: 'Q1',
      options: ['A', 'B', 'C', 'D'],
      answerIndex: 1,
      explanation: 'B',
    },
    {
      id: 'q2',
      prompt: 'Q2',
      options: ['A', 'B', 'C', 'D'],
      answerIndex: 2,
      explanation: 'C',
    },
    {
      id: 'q3',
      prompt: 'Q3',
      options: ['A', 'B', 'C', 'D'],
      answerIndex: 0,
      explanation: 'A',
    },
  ],
};

const T0 = 1_700_000_000_000;

describe('captureMistakes', () => {
  it('captures only answered-wrong questions and ignores correct or unanswered questions', () => {
    // q1 wrong (0 vs 1), q2 correct (2 vs 2), q3 unanswered
    const existing: MistakeBankEntry[] = [];
    const result = captureMistakes(SAMPLE_SET, { q1: 0, q2: 2 }, existing, T0);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      id: 'jlpt-test-set::q1',
      readingSetId: 'jlpt-test-set',
      questionId: 'q1',
      exam: 'JLPT_N2',
      chosenIndex: 0,
      correctIndex: 1,
      capturedAt: T0,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: T0,
    });
    expect(existing).toEqual([]);
  });

  it('resets SRS progress and updates chosenIndex when an existing mistake is missed again', () => {
    const prior: MistakeBankEntry = {
      id: 'jlpt-test-set::q1',
      readingSetId: 'jlpt-test-set',
      questionId: 'q1',
      exam: 'JLPT_N2',
      chosenIndex: 0,
      correctIndex: 1,
      capturedAt: T0 - 10 * DAY_MS,
      lastReviewedAt: T0 - 3 * DAY_MS,
      intervalDays: 7,
      repetitions: 3,
      nextReviewAt: T0 + 4 * DAY_MS,
    };

    const result = captureMistakes(SAMPLE_SET, { q1: 3 }, [prior], T0);
    expect(result).toHaveLength(1);
    expect(result[0].chosenIndex).toBe(3);
    expect(result[0].repetitions).toBe(0);
    expect(result[0].intervalDays).toBe(1);
    expect(result[0].nextReviewAt).toBe(T0);
    expect(prior.repetitions).toBe(3);
  });

  it('captures correctly answered or unanswered questions flagged in uncertainIds without duplicating wrong answers', () => {
    // q1 wrong + uncertain, q2 correct (2===2) + uncertain, q3 unanswered + uncertain
    const result = captureMistakes(
      SAMPLE_SET,
      { q1: 0, q2: 2 },
      [],
      T0,
      new Set(['q1', 'q2', 'q3']),
    );

    expect(result).toHaveLength(3);
    expect(result.map((e) => e.questionId)).toEqual(['q1', 'q2', 'q3']);
    // Correct-but-uncertain q2 keeps chosenIndex === correctIndex and is immediately due
    expect(result[1]).toMatchObject({
      id: 'jlpt-test-set::q2',
      chosenIndex: 2,
      correctIndex: 2,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: T0,
    });
    // Unanswered-but-uncertain q3 stores a schema-valid non-negative integer chosenIndex
    expect(Number.isInteger(result[2].chosenIndex)).toBe(true);
    expect(result[2].chosenIndex).toBeGreaterThanOrEqual(0);
  });
});

describe('applyReviewResult', () => {
  const baseEntry: MistakeBankEntry = {
    id: 'jlpt-test-set::q1',
    readingSetId: 'jlpt-test-set',
    questionId: 'q1',
    exam: 'JLPT_N2',
    chosenIndex: 0,
    correctIndex: 1,
    capturedAt: T0,
    intervalDays: 1,
    repetitions: 0,
    nextReviewAt: T0,
  };

  it('advances intervals along 1 -> 3 -> 7 -> 14 -> 30 -> 30 on consecutive correct reviews', () => {
    let entry = baseEntry;
    let now = T0;

    for (const expectedDays of [...SRS_INTERVALS_DAYS, 30]) {
      const updated = applyReviewResult(entry, true, now);
      expect(updated.intervalDays).toBe(expectedDays);
      expect(updated.repetitions).toBe(entry.repetitions + 1);
      expect(updated.lastReviewedAt).toBe(now);
      expect(updated.nextReviewAt).toBe(now + expectedDays * DAY_MS);
      entry = updated;
      now = updated.nextReviewAt;
    }

    // Input object was never mutated
    expect(baseEntry.repetitions).toBe(0);
  });

  it('resets repetitions to 0 and intervalDays to 1 when answered incorrectly', () => {
    const advanced: MistakeBankEntry = {
      ...baseEntry,
      repetitions: 4,
      intervalDays: 14,
      nextReviewAt: T0,
    };

    const reset = applyReviewResult(advanced, false, T0);
    expect(reset.repetitions).toBe(0);
    expect(reset.intervalDays).toBe(1);
    expect(reset.lastReviewedAt).toBe(T0);
    expect(reset.nextReviewAt).toBe(T0 + DAY_MS);
    expect(advanced.repetitions).toBe(4);
  });
});

describe('getDueMistakes', () => {
  const entries: MistakeBankEntry[] = [
    {
      id: 'toeic::q1',
      readingSetId: 'toeic-1',
      questionId: 'q1',
      exam: 'TOEIC',
      chosenIndex: 0,
      correctIndex: 1,
      capturedAt: T0 - 2 * DAY_MS,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: T0 - DAY_MS,
    },
    {
      id: 'jlpt-n3::q1',
      readingSetId: 'n3-1',
      questionId: 'q1',
      exam: 'JLPT_N3',
      chosenIndex: 2,
      correctIndex: 1,
      capturedAt: T0 - 5 * DAY_MS,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: T0 - 3 * DAY_MS,
    },
    {
      id: 'jlpt-n2::q2',
      readingSetId: 'n2-1',
      questionId: 'q2',
      exam: 'JLPT_N2',
      chosenIndex: 1,
      correctIndex: 3,
      capturedAt: T0,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: T0,
    },
    {
      id: 'toeic::future',
      readingSetId: 'toeic-1',
      questionId: 'q9',
      exam: 'TOEIC',
      chosenIndex: 0,
      correctIndex: 2,
      capturedAt: T0,
      intervalDays: 3,
      repetitions: 2,
      nextReviewAt: T0 + 3 * DAY_MS,
    },
  ];

  it('filters entries due at or before nowMs and sorts most overdue first', () => {
    const dueAll = getDueMistakes(entries, T0, 'ALL');
    expect(dueAll.map((e) => e.id)).toEqual([
      'jlpt-n3::q1',
      'toeic::q1',
      'jlpt-n2::q2',
    ]);
  });

  it('filters due entries by JLPT (N3 + N2 + N1) and TOEIC', () => {
    const n1Entry: MistakeBankEntry = {
      id: 'jlpt-n1::q1',
      readingSetId: 'n1-1',
      questionId: 'q1',
      exam: 'JLPT_N1',
      chosenIndex: 0,
      correctIndex: 2,
      capturedAt: T0 - DAY_MS,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: T0 - DAY_MS,
    };
    const dueJlpt = getDueMistakes([...entries, n1Entry], T0, 'JLPT');
    expect(dueJlpt.map((e) => e.id)).toEqual([
      'jlpt-n3::q1',
      'jlpt-n1::q1',
      'jlpt-n2::q2',
    ]);

    const dueToeic = getDueMistakes([...entries, n1Entry], T0, 'TOEIC');
    expect(dueToeic.map((e) => e.id)).toEqual(['toeic::q1']);
  });
});
