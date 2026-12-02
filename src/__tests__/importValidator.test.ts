import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MistakeBankEntry, ReadingSet } from '../types/reading';
import {
  SAMPLE_IMPORT_JSON,
  inferReadingSection,
  mergeMistakeEntries,
  mergeReadingSets,
  validateReadingImport,
} from '../utils/importValidator';
import { saveStorageEntriesAtomic } from '../utils/storage';

const BASE_SET: ReadingSet = {
  id: 'set-a',
  exam: 'JLPT_N2',
  title: 'Original Set A',
  targetTimeSec: 300,
  passages: [{ id: 'p1', label: '本文', content: '本文内容' }],
  questions: [
    {
      id: 'q1',
      prompt: 'Prompt 1',
      options: ['Opt 1', 'Opt 2'],
      answerIndex: 0,
      explanation: 'Explanation 1',
    },
  ],
};

const UPDATED_SET_A: ReadingSet = {
  ...BASE_SET,
  title: 'Overwritten Set A',
  targetTimeSec: 240,
};

const NEW_SET_B: ReadingSet = {
  id: 'set-b',
  exam: 'TOEIC',
  title: 'New TOEIC Set B',
  targetTimeSec: 360,
  passages: [{ id: 'p1', label: 'Email', content: 'Dear Team, please review.' }],
  questions: [
    {
      id: 'q1',
      prompt: 'What is requested?',
      options: ['A', 'B', 'C', 'D'],
      answerIndex: 2,
      explanation: 'C matches the email.',
    },
  ],
};

describe('validateReadingImport', () => {
  it('accepts SAMPLE_IMPORT_JSON and raw ReadingSet[] array', () => {
    const sampleRes = validateReadingImport(SAMPLE_IMPORT_JSON);
    expect(sampleRes.ok).toBe(true);
    if (sampleRes.ok) {
      expect(sampleRes.sets).toHaveLength(2);
      expect(sampleRes.sets[0].exam).toBe('JLPT_N3');
      expect(sampleRes.sets[1].exam).toBe('TOEIC');
    }

    const arrayRes = validateReadingImport(JSON.stringify([BASE_SET, NEW_SET_B]));
    expect(arrayRes.ok).toBe(true);
    if (arrayRes.ok) {
      expect(arrayRes.sets).toHaveLength(2);
    }
  });

  it('reports syntax errors and empty payloads cleanly', () => {
    expect(validateReadingImport('   ')).toEqual({
      ok: false,
      errors: ['Nội dung JSON đang trống.'],
    });

    const broken = validateReadingImport('{ "sets": [');
    expect(broken.ok).toBe(false);
    if (!broken.ok) {
      expect(broken.errors[0]).toMatch(/Lỗi cú pháp JSON/);
    }
  });

  it('collects detailed field errors: missing fields, bad exam, empty passages, out-of-range answerIndex', () => {
    const badPayload = {
      sets: [
        {
          id: '',
          exam: 'JLPT_N0',
          title: '',
          targetTimeSec: 0,
          passages: [],
          questions: [
            {
              id: 'q1',
              prompt: 'Q?',
              options: ['Only A', 'Only B'],
              answerIndex: 5,
              explanation: '',
            },
          ],
        },
      ],
    };

    const res = validateReadingImport(JSON.stringify(badPayload));
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes('sets[0].id'))).toBe(true);
      expect(res.errors.some((e) => e.includes('sets[0].title'))).toBe(true);
      expect(res.errors.some((e) => e.includes('sets[0].exam'))).toBe(true);
      expect(res.errors.some((e) => e.includes('sets[0].targetTimeSec'))).toBe(true);
      expect(res.errors.some((e) => e.includes('sets[0].passages'))).toBe(true);
      expect(res.errors.some((e) => e.includes('sets[0].questions[0].answerIndex'))).toBe(true);
      expect(res.errors.some((e) => e.includes('sets[0].questions[0].explanation'))).toBe(true);
    }
  });

  it('rejects duplicate set IDs inside the same import payload', () => {
    const res = validateReadingImport(JSON.stringify([BASE_SET, { ...BASE_SET }]));
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes('Trùng id "set-a"'))).toBe(true);
    }
  });

  it('validates optional backup mistakes inside object payload', () => {
    const validMistake: MistakeBankEntry = {
      id: 'set-a::q1',
      readingSetId: 'set-a',
      questionId: 'q1',
      exam: 'JLPT_N2',
      chosenIndex: 1,
      correctIndex: 0,
      capturedAt: 1_700_000_000_000,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: 1_700_000_000_000,
    };

    const okBackup = validateReadingImport(
      JSON.stringify({ version: 1, sets: [BASE_SET], mistakes: [validMistake] }),
    );
    expect(okBackup.ok).toBe(true);
    if (okBackup.ok) {
      expect(okBackup.mistakes).toEqual([validMistake]);
    }

    const badBackup = validateReadingImport(
      JSON.stringify({
        version: 1,
        sets: [BASE_SET],
        mistakes: [{ ...validMistake, nextReviewAt: 'not-a-number' }],
      }),
    );
    expect(badBackup.ok).toBe(false);
    if (!badBackup.ok) {
      expect(badBackup.errors.some((e) => e.includes('mistakes[0].nextReviewAt'))).toBe(true);
    }
  });

  it('infers default sections and permits passages: [] strictly for bunpou and part5', () => {
    expect(inferReadingSection({ exam: 'JLPT_N3' })).toBe('dokkai');
    expect(inferReadingSection({ exam: 'JLPT_N2' })).toBe('dokkai');
    expect(inferReadingSection({ exam: 'TOEIC' })).toBe('part7');
    expect(inferReadingSection({ exam: 'JLPT_N2', section: 'bunpou' })).toBe('bunpou');
    expect(inferReadingSection({ exam: 'TOEIC', section: 'part5' })).toBe('part5');
    expect(inferReadingSection({ exam: 'TOEIC', section: 'part6' })).toBe('part6');

    const bunpouSet: ReadingSet = {
      ...BASE_SET,
      id: 'jlpt-bunpou-ok',
      exam: 'JLPT_N3',
      section: 'bunpou',
      passages: [],
    };
    const part5Set: ReadingSet = {
      ...NEW_SET_B,
      id: 'toeic-part5-ok',
      exam: 'TOEIC',
      section: 'part5',
      passages: [],
    };

    const okRes = validateReadingImport(JSON.stringify([bunpouSet, part5Set]));
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.sets[0].section).toBe('bunpou');
      expect(okRes.sets[0].passages).toEqual([]);
      expect(okRes.sets[1].section).toBe('part5');
      expect(okRes.sets[1].passages).toEqual([]);
    }

    // Empty passages must STILL fail for dokkai, part6, part7, and legacy sets omitting section
    for (const invalidEmpty of [
      { ...BASE_SET, id: 'empty-legacy', passages: [] },
      { ...BASE_SET, id: 'empty-dokkai', section: 'dokkai', passages: [] },
      { ...NEW_SET_B, id: 'empty-part6', section: 'part6', passages: [] },
      { ...NEW_SET_B, id: 'empty-part7', section: 'part7', passages: [] },
    ]) {
      const res = validateReadingImport(JSON.stringify([invalidEmpty]));
      expect(res.ok, `${invalidEmpty.id} should fail empty passages`).toBe(false);
      if (!res.ok) {
        expect(res.errors.some((e) => e.includes('sets[0].passages'))).toBe(true);
      }
    }

    // Mismatched exam vs section must fail
    const mismatchRes = validateReadingImport(
      JSON.stringify([
        { ...NEW_SET_B, id: 'mismatch-1', exam: 'TOEIC', section: 'bunpou', passages: [] },
        { ...BASE_SET, id: 'mismatch-2', exam: 'JLPT_N2', section: 'part5', passages: [] },
      ]),
    );
    expect(mismatchRes.ok).toBe(false);
    if (!mismatchRes.ok) {
      expect(mismatchRes.errors.some((e) => e.includes('sets[0].section'))).toBe(true);
      expect(mismatchRes.errors.some((e) => e.includes('sets[1].section'))).toBe(true);
    }
  });

  it('supports JLPT_N1 across inferReadingSection, dokkai/bunpou sets, mistakes, and notes while rejecting TOEIC sections', () => {
    expect(inferReadingSection({ exam: 'JLPT_N1' })).toBe('dokkai');
    expect(inferReadingSection({ exam: 'JLPT_N1', section: 'bunpou' })).toBe('bunpou');

    const n1Dokkai: ReadingSet = {
      ...BASE_SET,
      id: 'jlpt-n1-dokkai-ok',
      exam: 'JLPT_N1',
      title: 'N1 評論[ひょうろん]',
    };
    const n1Bunpou: ReadingSet = {
      ...BASE_SET,
      id: 'jlpt-n1-bunpou-ok',
      exam: 'JLPT_N1',
      section: 'bunpou',
      passages: [],
    };
    const n1Mistake: MistakeBankEntry = {
      id: 'jlpt-n1-dokkai-ok::q1',
      readingSetId: 'jlpt-n1-dokkai-ok',
      questionId: 'q1',
      exam: 'JLPT_N1',
      chosenIndex: 1,
      correctIndex: 0,
      capturedAt: 1_700_000_000_000,
      intervalDays: 1,
      repetitions: 0,
      nextReviewAt: 1_700_000_000_000,
    };

    const okRes = validateReadingImport(
      JSON.stringify({
        version: 1,
        sets: [n1Dokkai, n1Bunpou],
        mistakes: [n1Mistake],
        notes: [
          {
            id: 'jlpt-n1-bunpou-ok::q1::〜を禁[きん]じ得[え]ない',
            exam: 'JLPT_N1',
            section: 'bunpou',
            readingSetId: 'jlpt-n1-bunpou-ok',
            readingSetTitle: 'N1 文法',
            questionId: 'q1',
            term: '〜を禁[きん]じ得[え]ない',
            meaning: 'Không thể kìm nén cảm xúc.',
            category: 'grammar',
            missCount: 1,
            lastMissedAt: 1_700_000_000_000,
          },
        ],
      }),
    );

    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.sets[0].exam).toBe('JLPT_N1');
      expect(okRes.sets[1].passages).toEqual([]);
      expect(okRes.mistakes?.[0].exam).toBe('JLPT_N1');
      expect(okRes.notes?.[0].exam).toBe('JLPT_N1');
    }

    const badSectionRes = validateReadingImport(
      JSON.stringify([
        { ...n1Bunpou, id: 'n1-bad-sec', section: 'part5', passages: [] },
      ]),
    );
    expect(badSectionRes.ok).toBe(false);
    if (!badSectionRes.ok) {
      expect(badSectionRes.errors.some((e) => e.includes('sets[0].section'))).toBe(true);
    }
  });
});

describe('mergeReadingSets', () => {
  it('skips duplicate IDs under skip strategy without mutating inputs', () => {
    const existing = [BASE_SET];
    const incoming = [UPDATED_SET_A, NEW_SET_B];
    const existingSnapshot = structuredClone(existing);
    const incomingSnapshot = structuredClone(incoming);

    const res = mergeReadingSets(existing, incoming, 'skip');
    expect(res.addedCount).toBe(1);
    expect(res.updatedCount).toBe(0);
    expect(res.skippedCount).toBe(1);
    expect(res.overwrittenIds).toEqual([]);
    expect(res.merged[0].title).toBe('Original Set A');
    expect(res.merged[1].id).toBe('set-b');
    expect(existing).toEqual(existingSnapshot);
    expect(incoming).toEqual(incomingSnapshot);
  });

  it('replaces duplicate IDs in-place under overwrite strategy without mutating inputs', () => {
    const existing = [BASE_SET];
    const incoming = [UPDATED_SET_A, NEW_SET_B];
    const existingSnapshot = structuredClone(existing);
    const incomingSnapshot = structuredClone(incoming);

    const res = mergeReadingSets(existing, incoming, 'overwrite');
    expect(res.addedCount).toBe(1);
    expect(res.updatedCount).toBe(1);
    expect(res.skippedCount).toBe(0);
    expect(res.overwrittenIds).toEqual(['set-a']);
    expect(res.merged[0].title).toBe('Overwritten Set A');
    expect(res.merged[1].id).toBe('set-b');
    expect(existing).toEqual(existingSnapshot);
    expect(incoming).toEqual(incomingSnapshot);
  });
});

describe('mergeMistakeEntries (backup restore)', () => {
  const existingEntry: MistakeBankEntry = {
    id: 'set-a::q1',
    readingSetId: 'set-a',
    questionId: 'q1',
    exam: 'JLPT_N2',
    chosenIndex: 1,
    correctIndex: 0,
    capturedAt: 1000,
    intervalDays: 1,
    repetitions: 0,
    nextReviewAt: 1000,
  };

  const incomingUpdated: MistakeBankEntry = {
    ...existingEntry,
    repetitions: 2,
    intervalDays: 3,
    nextReviewAt: 5000,
  };

  const incomingNew: MistakeBankEntry = {
    id: 'set-b::q1',
    readingSetId: 'set-b',
    questionId: 'q1',
    exam: 'TOEIC',
    chosenIndex: 0,
    correctIndex: 2,
    capturedAt: 2000,
    intervalDays: 1,
    repetitions: 0,
    nextReviewAt: 2000,
  };

  const orphanEntry: MistakeBankEntry = {
    ...incomingNew,
    id: 'missing-set::q9',
    readingSetId: 'missing-set',
  };

  it('merges valid backup mistakes and drops orphan entries whose readingSetId is absent', () => {
    const validSetIds = new Set(['set-a', 'set-b']);

    const skipped = mergeMistakeEntries(
      [existingEntry],
      [incomingUpdated, incomingNew, orphanEntry],
      validSetIds,
      'skip',
    );
    expect(skipped.addedCount).toBe(1);
    expect(skipped.updatedCount).toBe(0);
    expect(skipped.skippedCount).toBe(2);
    expect(skipped.merged.find((m) => m.id === 'set-a::q1')?.repetitions).toBe(0);
    expect(skipped.merged.some((m) => m.readingSetId === 'missing-set')).toBe(false);

    const overwritten = mergeMistakeEntries(
      [existingEntry],
      [incomingUpdated, incomingNew, orphanEntry],
      validSetIds,
      'overwrite',
    );
    expect(overwritten.addedCount).toBe(1);
    expect(overwritten.updatedCount).toBe(1);
    expect(overwritten.skippedCount).toBe(1);
    expect(overwritten.merged.find((m) => m.id === 'set-a::q1')?.repetitions).toBe(2);
  });
});

describe('saveStorageEntriesAtomic (QuotaExceededError rollback)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rolls back earlier keys when a later write throws QuotaExceededError', () => {
    window.localStorage.setItem('sets:v1', JSON.stringify([BASE_SET]));
    window.localStorage.setItem('mistakes:v1', JSON.stringify([]));

    const originalSetItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      if (key === 'mistakes:v1') {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      }
      return originalSetItem.call(this, key, value);
    });

    const result = saveStorageEntriesAtomic([
      { key: 'sets:v1', value: [BASE_SET, NEW_SET_B] },
      { key: 'mistakes:v1', value: [{ id: 'm1' }] },
    ]);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.isQuotaExceeded).toBe(true);
    }
    // sets:v1 must be rolled back to its original pre-transaction state
    expect(JSON.parse(window.localStorage.getItem('sets:v1')!)).toEqual([BASE_SET]);
    expect(JSON.parse(window.localStorage.getItem('mistakes:v1')!)).toEqual([]);
  });
});
