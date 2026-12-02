import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { AutoNoteEntry, ReadingSet } from '../types/reading';
import {
  captureAutoNotes,
  filterAndSortAutoNotes,
  getSetKeyPoints,
  makeAutoNoteId,
  mergeAutoNotes,
} from '../utils/autoNotes';
import { stripFurigana } from '../utils/furigana';
import { validateReadingImport } from '../utils/importValidator';
import { GEMINI_API_KEY_STORAGE_KEY } from '../utils/geminiClient';
import {
  NOTES_STORAGE_KEY,
  useWorkspaceState,
} from '../hooks/useWorkspaceState';
import { JLPT_N2_MOCK_SET, TOEIC_MOCK_SET } from '../data/mockReadingData';

const BUNPOU_SET_WITH_KEYPOINTS: ReadingSet = {
  id: 'jlpt-n2-bp-sample',
  exam: 'JLPT_N2',
  section: 'bunpou',
  title: '文法[ぶんぽう]テスト',
  targetTimeSec: 300,
  passages: [],
  questions: [
    {
      id: 'q1',
      prompt: '発売[はつばい]を延期[えんき]（　　）。',
      options: ['せざるを得[え]ない', 'しかねない', 'するどころではない', 'するわけがない'],
      answerIndex: 0,
      explanation:
        '「Vない + ざるを得ない」diễn tả bất đắc dĩ phải làm. Bẫy:「〜かねない」chỉ nguy cơ tiêu cực.',
    },
    {
      id: 'q2',
      prompt: '質問[しつもん]にはお答[こた]え（　　）。',
      options: ['しかねます', 'しかねません', 'しきれません', 'しぬきます'],
      answerIndex: 0,
      explanation:
        'Cặp bẫy kinh điển N2:「Vます + かねる」= rất khó / không thể đáp ứng được. Bẫy:「〜かねない」là e rằng sẽ xảy ra.',
    },
  ],
  keyPoints: [
    {
      id: 'kp-1',
      term: '〜ざるを得[え]ない',
      meaning: 'Đành phải / bất đắc dĩ phải làm vì không còn lựa chọn khác.',
      category: 'grammar',
      note: 'する → せざるを得ない (đặc biệt).',
      questionId: 'q1',
    },
    {
      id: 'kp-general',
      term: '延期[えんき]する',
      meaning: 'Trì hoãn lịch phát hành/tổ chức.',
      category: 'vocab',
    },
  ],
};

const PART5_SET_FALLBACK: ReadingSet = {
  id: 'toeic-p5-sample',
  exam: 'TOEIC',
  section: 'part5',
  title: 'Part 5 Speed Sample',
  targetTimeSec: 180,
  passages: [],
  questions: [
    {
      id: 'p5-q1',
      prompt: 'Final disbursement is ________ upon verification.',
      options: ['contingent', 'consistent', 'compliant', 'consecutive'],
      answerIndex: 0,
      explanation:
        'Collocation 900+: "be contingent upon/on N" (phụ thuộc vào điều kiện). Bẫy giới từ: "consistent with", "compliant with".',
    },
    {
      id: 'p5-q2',
      prompt: 'Upon ________ of the inspection, permits are issued.',
      options: ['complete', 'completing', 'completion', 'completely'],
      answerIndex: 2,
      explanation:
        'Bẫy kinh điển giữa Danh từ và V-ing: có giới từ "of" phía sau nên phải chọn danh từ "completion".',
    },
  ],
};

describe('getSetKeyPoints', () => {
  it('returns explicit keyPoints when declared without mutating source array', () => {
    const points = getSetKeyPoints(BUNPOU_SET_WITH_KEYPOINTS);
    expect(points).toEqual(BUNPOU_SET_WITH_KEYPOINTS.keyPoints);
    expect(points).not.toBe(BUNPOU_SET_WITH_KEYPOINTS.keyPoints);
  });

  it('derives clean fallback keyPoints (term, meaning, trap note, category) when keyPoints is absent or empty', () => {
    const fromOmitted = getSetKeyPoints(PART5_SET_FALLBACK);
    expect(fromOmitted).toHaveLength(2);
    expect(fromOmitted[0]).toMatchObject({
      term: 'contingent',
      category: 'vocab',
      questionId: 'p5-q1',
    });
    expect(fromOmitted[0].meaning).toContain('be contingent upon/on N');
    expect(fromOmitted[0].note).toMatch(/^Bẫy giới từ:/);

    expect(fromOmitted[1]).toMatchObject({
      term: 'completion',
      category: 'trap',
      questionId: 'p5-q2',
    });

    const fromEmpty = getSetKeyPoints({ ...PART5_SET_FALLBACK, keyPoints: [] });
    expect(fromEmpty).toEqual(fromOmitted);
  });

  it('truncates long JLPT fallback terms safely along Furigana boundaries without broken brackets', () => {
    const longJpOption =
      '地方[ちほう]の医療機関[いりょうきかん]や公共交通[こうきょうこうつう]の整備[せいび]を進[すす]めながら、住民[じゅうみん]同士[どうし]の相互[そうご]理解[りかい]と生活[せいかつ]基盤[きばん]の充実[じゅうじつ]を図[はか]ることが大切[たいせつ]であるため、自治体[じちたい]による長期[ちょうき]支援[しえん]と地域[ちいき]全体[ぜんたい]の協力[きょうりょく]体制[たいせい]の構築[こうちく]および継続的[けいぞくてき]な見直[みなお]しが不可欠[ふかけつ]である。';
    const longSet: ReadingSet = {
      ...JLPT_N2_MOCK_SET,
      id: 'jlpt-long-opt',
      questions: [
        {
          id: 'lq1',
          prompt: 'テスト',
          options: [longJpOption, '別[べつ]の選択肢[せんたくし]'],
          answerIndex: 0,
          explanation: 'Cấu trúc nhấn mạnh cần ghi nhớ.',
        },
      ],
    };

    const [kp] = getSetKeyPoints(longSet);
    expect(stripFurigana(longJpOption).length).toBeGreaterThan(84);
    expect(kp.term.endsWith('…')).toBe(true);
    expect(stripFurigana(kp.term).length).toBeLessThanOrEqual(85);
    expect(stripFurigana(kp.term)).not.toMatch(/[[\]]/);
  });
});

describe('captureAutoNotes', () => {
  it('captures wrong answers, skips correct/unanswered, prioritizes questionId keyPoints, and falls back when unmatched', () => {
    const t1 = 1_700_000_000_000;
    const initial: AutoNoteEntry[] = [];

    // q1 missed (has explicit kp-1), q2 missed (no matching kp -> fallback)
    const result = captureAutoNotes(
      BUNPOU_SET_WITH_KEYPOINTS,
      { q1: 1, q2: 2 },
      initial,
      t1,
    );

    expect(initial).toEqual([]);
    expect(result).toHaveLength(2);

    // q1 uses explicit keyPoint kp-1, NOT set-level kp-general
    expect(result[0]).toEqual({
      id: makeAutoNoteId('jlpt-n2-bp-sample', 'q1', '〜ざるを得[え]ない'),
      exam: 'JLPT_N2',
      section: 'bunpou',
      readingSetId: 'jlpt-n2-bp-sample',
      readingSetTitle: '文法[ぶんぽう]テスト',
      questionId: 'q1',
      term: '〜ざるを得[え]ない',
      meaning: 'Đành phải / bất đắc dĩ phải làm vì không còn lựa chọn khác.',
      category: 'grammar',
      note: 'する → せざるを得ない (đặc biệt).',
      missCount: 1,
      lastMissedAt: t1,
    });

    // q2 falls back cleanly to question answer & explanation
    expect(result[1]).toMatchObject({
      id: makeAutoNoteId('jlpt-n2-bp-sample', 'q2', 'しかねます'),
      questionId: 'q2',
      term: 'しかねます',
      category: 'trap',
      missCount: 1,
      lastMissedAt: t1,
    });
    expect(result[1].note).toMatch(/^Bẫy:/);
  });

  it('ignores correct and unanswered questions and preserves existing array reference when nothing is missed', () => {
    const existing: AutoNoteEntry[] = [
      {
        id: 'toeic-p5-sample::p5-q1::contingent',
        exam: 'TOEIC',
        section: 'part5',
        readingSetId: 'toeic-p5-sample',
        readingSetTitle: 'Part 5 Speed Sample',
        questionId: 'p5-q1',
        term: 'contingent',
        meaning: 'be contingent upon',
        category: 'vocab',
        missCount: 1,
        lastMissedAt: 1000,
      },
    ];

    // p5-q1 correct (0), p5-q2 unanswered
    const unchanged = captureAutoNotes(
      PART5_SET_FALLBACK,
      { 'p5-q1': 0 },
      existing,
      2000,
    );
    expect(unchanged).toBe(existing);
    expect(unchanged).toHaveLength(1);
  });

  it('deduplicates by stable key and increments missCount + updates lastMissedAt when missed again', () => {
    const t1 = 1_700_000_000_000;
    const t2 = 1_700_000_090_000;

    const first = captureAutoNotes(
      PART5_SET_FALLBACK,
      { 'p5-q1': 1, 'p5-q2': 2 }, // p5-q1 wrong, p5-q2 right
      [],
      t1,
    );
    expect(first).toHaveLength(1);
    expect(first[0].missCount).toBe(1);
    expect(first[0].lastMissedAt).toBe(t1);

    const snapshot = structuredClone(first);
    const second = captureAutoNotes(
      PART5_SET_FALLBACK,
      { 'p5-q1': 3 },
      first,
      t2,
    );

    expect(first).toEqual(snapshot); // non-mutating
    expect(second).toHaveLength(1);
    expect(second[0].id).toBe('toeic-p5-sample::p5-q1::contingent');
    expect(second[0].missCount).toBe(2);
    expect(second[0].lastMissedAt).toBe(t2);
  });

  it('captures correctly answered questions flagged in uncertainIds using explicit keyPoints and fallback', () => {
    const t1 = 1_700_000_000_000;
    // q1 correct (0===0) + uncertain (uses explicit kp-1); q2 correct (0===0) + uncertain (uses fallback)
    const captured = captureAutoNotes(
      BUNPOU_SET_WITH_KEYPOINTS,
      { q1: 0, q2: 0 },
      [],
      t1,
      new Set(['q1', 'q2']),
    );

    expect(captured).toHaveLength(2);
    expect(captured[0]).toMatchObject({
      questionId: 'q1',
      term: '〜ざるを得[え]ない',
      category: 'grammar',
      missCount: 1,
      lastMissedAt: t1,
    });
    expect(captured[1]).toMatchObject({
      questionId: 'q2',
      term: 'しかねます',
      missCount: 1,
      lastMissedAt: t1,
    });
  });
});

describe('mergeAutoNotes & filterAndSortAutoNotes', () => {
  const noteA: AutoNoteEntry = {
    id: 'set-1::q1::おかげで',
    exam: 'JLPT_N3',
    section: 'bunpou',
    readingSetId: 'set-1',
    readingSetTitle: 'N3 Bunpou',
    questionId: 'q1',
    term: 'おかげで',
    meaning: 'Nhờ có...',
    category: 'grammar',
    missCount: 1,
    lastMissedAt: 1000,
  };

  const noteAUpdated: AutoNoteEntry = {
    ...noteA,
    missCount: 4,
    lastMissedAt: 5000,
  };

  const noteB: AutoNoteEntry = {
    id: 'set-2::q1::contingent',
    exam: 'TOEIC',
    section: 'part5',
    readingSetId: 'set-2',
    readingSetTitle: 'Part 5',
    questionId: 'q1',
    term: 'contingent',
    meaning: 'Phụ thuộc vào điều kiện',
    category: 'vocab',
    missCount: 2,
    lastMissedAt: 3000,
  };

  const noteC: AutoNoteEntry = {
    ...noteA,
    id: 'set-1::q2::たびに',
    questionId: 'q2',
    term: 'たびに',
    missCount: 2,
    lastMissedAt: 6000,
  };

  it('handles skip and overwrite strategies cleanly without mutating inputs', () => {
    const existing = [noteA];
    const incoming = [noteAUpdated, noteB];
    const existingSnap = structuredClone(existing);

    const skipped = mergeAutoNotes(existing, incoming, 'skip');
    expect(skipped).toEqual({
      merged: [noteA, noteB],
      addedCount: 1,
      updatedCount: 0,
      skippedCount: 1,
    });
    expect(existing).toEqual(existingSnap);

    const overwritten = mergeAutoNotes(existing, incoming, 'overwrite');
    expect(overwritten).toEqual({
      merged: [noteAUpdated, noteB],
      addedCount: 1,
      updatedCount: 1,
      skippedCount: 0,
    });
    expect(existing).toEqual(existingSnap);
  });

  it('filters by exam and sorts by missCount DESC then lastMissedAt DESC', () => {
    const allSorted = filterAndSortAutoNotes([noteA, noteB, noteC], 'ALL');
    expect(allSorted.map((n) => n.id)).toEqual([
      noteC.id, // miss 2, ts 6000
      noteB.id, // miss 2, ts 3000
      noteA.id, // miss 1, ts 1000
    ]);

    expect(filterAndSortAutoNotes([noteA, noteB, noteC], 'JLPT').map((n) => n.id)).toEqual([
      noteC.id,
      noteA.id,
    ]);
    const noteN1: AutoNoteEntry = {
      ...noteA,
      id: 'set-n1::q1::禁じ得ない',
      exam: 'JLPT_N1',
      term: '禁[きん]じ得[え]ない',
      missCount: 3,
      lastMissedAt: 7000,
    };
    expect(
      filterAndSortAutoNotes([noteA, noteB, noteC, noteN1], 'JLPT').map((n) => n.id),
    ).toEqual([noteN1.id, noteC.id, noteA.id]);
    expect(filterAndSortAutoNotes([noteA, noteB, noteC], 'TOEIC').map((n) => n.id)).toEqual([
      noteB.id,
    ]);
  });
});

describe('validateReadingImport backward compatibility for keyPoints & notes', () => {
  it('accepts ReadingSet with valid keyPoints and backup payload with valid notes', () => {
    const validNote: AutoNoteEntry = {
      id: 'jlpt-n2-bp-sample::q1::〜ざるを得[え]ない',
      exam: 'JLPT_N2',
      section: 'bunpou',
      readingSetId: 'jlpt-n2-bp-sample',
      readingSetTitle: '文法[ぶんぽう]テスト',
      questionId: 'q1',
      term: '〜ざるを得[え]ない',
      meaning: 'Bất đắc dĩ phải làm.',
      category: 'grammar',
      missCount: 2,
      lastMissedAt: 1_700_000_000_000,
    };

    const res = validateReadingImport(
      JSON.stringify({
        version: 1,
        sets: [BUNPOU_SET_WITH_KEYPOINTS, PART5_SET_FALLBACK],
        notes: [validNote],
      }),
    );

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.sets[0].keyPoints).toHaveLength(2);
      expect(res.sets[1].keyPoints).toBeUndefined();
      expect(res.notes).toEqual([validNote]);
    }
  });

  it('rejects malformed keyPoints and notes with clear field errors', () => {
    const badRes = validateReadingImport(
      JSON.stringify({
        version: 1,
        sets: [
          {
            ...PART5_SET_FALLBACK,
            keyPoints: [
              { id: 'k1', term: '', meaning: 'ok', category: 'invalid' },
              { id: 'k1', term: 'dup', meaning: 'ok', category: 'vocab' },
            ],
          },
        ],
        notes: [
          {
            id: 'n1',
            exam: 'TOEIC',
            section: 'bunpou',
            readingSetId: 'toeic-p5-sample',
            readingSetTitle: 'Part 5',
            questionId: 'p5-q1',
            term: 'contingent',
            meaning: 'dep',
            category: 'vocab',
            missCount: 0,
            lastMissedAt: 'bad-ts',
          },
        ],
      }),
    );

    expect(badRes.ok).toBe(false);
    if (!badRes.ok) {
      expect(badRes.errors.some((e) => e.includes('sets[0].keyPoints[0].term'))).toBe(true);
      expect(badRes.errors.some((e) => e.includes('sets[0].keyPoints[0].category'))).toBe(true);
      expect(badRes.errors.some((e) => e.includes('sets[0].keyPoints[1].id'))).toBe(true);
      expect(badRes.errors.some((e) => e.includes('notes[0].section'))).toBe(true);
      expect(badRes.errors.some((e) => e.includes('notes[0].missCount'))).toBe(true);
      expect(badRes.errors.some((e) => e.includes('notes[0].lastMissedAt'))).toBe(true);
    }
  });
});

describe('useWorkspaceState Auto-Note persistence & backup privacy', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('captures autoNotes on submitPane, persists to notes:v1, supports delete/clear, and excludes Gemini key from backup', () => {
    window.localStorage.setItem(
      GEMINI_API_KEY_STORAGE_KEY,
      JSON.stringify('AIza-secret-should-never-export'),
    );

    const { result, unmount } = renderHook(() =>
      useWorkspaceState([JLPT_N2_MOCK_SET, TOEIC_MOCK_SET], 'toeic-part5'),
    );

    const activePart5 = result.current.activeSets.toeic;
    const firstQ = activePart5.questions[0];
    const wrongIndex = (firstQ.answerIndex + 1) % firstQ.options.length;

    act(() => {
      result.current.selectAnswer('toeic', firstQ.id, wrongIndex);
    });
    act(() => {
      result.current.submitPane('toeic');
    });

    expect(result.current.autoNotes).toHaveLength(1);
    expect(result.current.autoNotes[0].questionId).toBe(firstQ.id);
    expect(result.current.autoNotes[0].missCount).toBe(1);

    const rawStored = window.localStorage.getItem(NOTES_STORAGE_KEY);
    expect(rawStored).not.toBeNull();
    expect(JSON.parse(rawStored!)).toHaveLength(1);

    // Backup includes notes and NEVER includes Gemini API key
    const backup = result.current.buildBackupPayload();
    expect(backup.notes).toHaveLength(1);
    expect(JSON.stringify(backup)).not.toContain('AIza-secret-should-never-export');

    // Survives remount
    unmount();
    const remounted = renderHook(() =>
      useWorkspaceState([JLPT_N2_MOCK_SET, TOEIC_MOCK_SET], 'toeic-part5'),
    );
    expect(remounted.result.current.autoNotes).toHaveLength(1);

    // Delete single note persists
    const noteId = remounted.result.current.autoNotes[0].id;
    act(() => {
      remounted.result.current.deleteAutoNote(noteId);
    });
    expect(remounted.result.current.autoNotes).toHaveLength(0);
    expect(JSON.parse(window.localStorage.getItem(NOTES_STORAGE_KEY)!)).toEqual([]);
  });
});

describe('useWorkspaceState Phase 6 examMode, elimination & uncertain flags', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('eliminates options (clearing selected answer), captures correct-but-uncertain answers into SRS & Auto-Note, and clears flags on resetPane', () => {
    const { result } = renderHook(() =>
      useWorkspaceState([JLPT_N2_MOCK_SET, TOEIC_MOCK_SET], 'toeic-part5'),
    );

    const activeSet = result.current.activeSets.toeic;
    const q1 = activeSet.questions[0];
    const q2 = activeSet.questions[1];

    // Select q1 answer then eliminate that same option -> selection must clear
    act(() => {
      result.current.selectAnswer('toeic', q1.id, q1.answerIndex);
    });
    expect(result.current.panes.toeic.answers[q1.id]).toBe(q1.answerIndex);

    act(() => {
      result.current.toggleEliminateOption('toeic', q1.id, q1.answerIndex);
    });
    expect(result.current.panes.toeic.eliminatedOptions?.[q1.id]).toEqual([
      q1.answerIndex,
    ]);
    expect(result.current.panes.toeic.answers[q1.id]).toBeUndefined();

    // Select q2 CORRECT answer + flag Phân vân -> submit must push q2 into BOTH mistakes & autoNotes
    act(() => {
      result.current.selectAnswer('toeic', q2.id, q2.answerIndex);
      result.current.toggleUncertainQuestion('toeic', q2.id);
    });
    expect(result.current.panes.toeic.uncertainQuestionIds).toEqual([q2.id]);

    act(() => {
      result.current.submitPane('toeic');
    });

    expect(result.current.mistakes.some((m) => m.questionId === q2.id)).toBe(true);
    expect(result.current.autoNotes.some((n) => n.questionId === q2.id)).toBe(true);

    // Reset clears answers, eliminatedOptions, and uncertainQuestionIds
    act(() => {
      result.current.resetPane('toeic');
    });
    expect(result.current.panes.toeic.submitted).toBe(false);
    expect(result.current.panes.toeic.answers).toEqual({});
    expect(result.current.panes.toeic.eliminatedOptions ?? {}).toEqual({});
    expect(result.current.panes.toeic.uncertainQuestionIds ?? []).toEqual([]);
  });

  it('auto-submits exactly once on examMode countdown expiry for a JLPT_N1 set without double-counting', () => {
    vi.useFakeTimers();

    const shortN1Set: ReadingSet = {
      id: 'jlpt-n1-quick-exam',
      exam: 'JLPT_N1',
      section: 'bunpou',
      title: 'N1 模擬[もぎ]',
      targetTimeSec: 3,
      passages: [],
      questions: [
        {
          id: 'n1-q1',
          prompt: 'テスト',
          options: ['A', 'B', 'C', 'D'],
          answerIndex: 0,
          explanation: 'A is right.',
        },
      ],
    };

    const { result } = renderHook(() =>
      useWorkspaceState([shortN1Set, TOEIC_MOCK_SET], 'jlpt-bunpou'),
    );

    act(() => {
      result.current.selectSet('jlpt', shortN1Set.id);
    });
    expect(result.current.activeSets.jlpt.id).toBe(shortN1Set.id);

    act(() => {
      result.current.selectAnswer('jlpt', 'n1-q1', 1); // wrong answer
      result.current.setExamMode(true);
    });
    expect(result.current.examMode).toBe(true);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.panes.jlpt.submitted).toBe(false);

    // Advance past 3s targetTimeSec (extra ticks must NOT double-submit)
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current.panes.jlpt.submitted).toBe(true);
    expect(result.current.panes.jlpt.elapsedSec).toBe(3);
    expect(result.current.autoNotes).toHaveLength(1);
    expect(result.current.autoNotes[0].exam).toBe('JLPT_N1');
    expect(result.current.autoNotes[0].missCount).toBe(1);
  });
});
