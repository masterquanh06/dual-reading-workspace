import { beforeEach, describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import {
  DEFAULT_READING_SETS,
  JLPT_N2_MOCK_SET,
  TOEIC_MOCK_SET,
} from '../data/mockReadingData';
import {
  SETS_STORAGE_KEY,
  useWorkspaceState,
} from '../hooks/useWorkspaceState';
import { captureAutoNotes, getSetKeyPoints } from '../utils/autoNotes';
import { parseFurigana, stripFurigana } from '../utils/furigana';
import {
  inferReadingSection,
  validateReadingImport,
} from '../utils/importValidator';
import { saveToStorage } from '../utils/storage';

const PHASE_5B_NEW_SET_IDS = [
  // 4 JLPT N3 Bunpou
  'jlpt-n3-bunpou-conditionals',
  'jlpt-n3-bunpou-voice-giving',
  'jlpt-n3-bunpou-hearsay-keigo',
  'jlpt-n3-bunpou-time-nuance',
  // 4 JLPT N2 Bunpou
  'jlpt-n2-bunpou-formal-context',
  'jlpt-n2-bunpou-cause-emotion',
  'jlpt-n2-bunpou-urgency-limits',
  'jlpt-n2-bunpou-change-concession',
  // 6 TOEIC Part 5
  'toeic-p5-speed-drill-3',
  'toeic-p5-speed-drill-4',
  'toeic-p5-speed-drill-5',
  'toeic-p5-speed-drill-6',
  'toeic-p5-speed-drill-7',
  'toeic-p5-speed-drill-8',
  // 6 TOEIC Part 6
  'toeic-p6-it-maintenance',
  'toeic-p6-partner-contract',
  'toeic-p6-product-launch-article',
  'toeic-p6-delivery-complaint',
  'toeic-p6-travel-expense-policy',
  'toeic-p6-internal-training',
] as const;

describe('DEFAULT_READING_SETS quality & schema audit (46 sets)', () => {
  it('passes validateReadingImport with zero schema errors', () => {
    const result = validateReadingImport(JSON.stringify(DEFAULT_READING_SETS));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.sets).toHaveLength(46);
    }
  });

  it('contains all 46 unique sets across dokkai, bunpou, part5, part6, and part7', () => {
    expect(DEFAULT_READING_SETS).toHaveLength(46);

    const uniqueIds = new Set(DEFAULT_READING_SETS.map((s) => s.id));
    expect(uniqueIds.size).toBe(46);

    const n3 = DEFAULT_READING_SETS.filter((s) => s.exam === 'JLPT_N3');
    const n2 = DEFAULT_READING_SETS.filter((s) => s.exam === 'JLPT_N2');
    const toeic = DEFAULT_READING_SETS.filter((s) => s.exam === 'TOEIC');

    expect(n3).toHaveLength(10);
    expect(n2).toHaveLength(10);
    expect(toeic).toHaveLength(26);

    const bySection = (sec: string) =>
      DEFAULT_READING_SETS.filter((s) => inferReadingSection(s) === sec);

    expect(bySection('dokkai')).toHaveLength(10);
    expect(bySection('bunpou')).toHaveLength(10);
    expect(bySection('part5')).toHaveLength(8);
    expect(bySection('part6')).toHaveLength(8);
    expect(bySection('part7')).toHaveLength(10);
  });

  it('has clean Furigana notation across all JLPT dokkai & bunpou sets with zero stray brackets', () => {
    const jlptSets = DEFAULT_READING_SETS.filter((s) => s.exam !== 'TOEIC');

    for (const set of jlptSets) {
      const section = inferReadingSection(set);
      if (section === 'dokkai') {
        expect(set.passages.length, `${set.id} dokkai passages`).toBeGreaterThanOrEqual(1);
        for (const passage of set.passages) {
          const tokens = parseFurigana(passage.content);
          const rubyTokens = tokens.filter((t) => t.reading !== undefined);
          expect(
            rubyTokens.length,
            `${set.id} (${passage.id}) must contain parsed Furigana tokens`,
          ).toBeGreaterThanOrEqual(15);

          const stripped = stripFurigana(passage.content);
          expect(
            stripped,
            `${set.id} (${passage.id}) contains malformed/stray [ or ] bracket`,
          ).not.toMatch(/[[\]]/);

          const charCount = stripped.replace(/\s+/g, '').length;
          if (set.exam === 'JLPT_N3') {
            expect(charCount, `${set.id} N3 length`).toBeGreaterThanOrEqual(210);
            expect(charCount, `${set.id} N3 length`).toBeLessThanOrEqual(340);
          } else {
            expect(charCount, `${set.id} N2 length`).toBeGreaterThanOrEqual(320);
            expect(charCount, `${set.id} N2 length`).toBeLessThanOrEqual(460);
          }
        }
      } else {
        expect(section).toBe('bunpou');
        expect(set.passages, `${set.id} bunpou must have empty passages`).toEqual([]);
        expect(set.questions.length, `${set.id} bunpou questions`).toBe(8);
      }

      expect(
        stripFurigana(set.title),
        `${set.id} title has stray brackets`,
      ).not.toMatch(/[[\]]/);

      for (const question of set.questions) {
        if (section === 'bunpou') {
          const promptRuby = parseFurigana(question.prompt).filter(
            (t) => t.reading !== undefined,
          );
          expect(
            promptRuby.length,
            `${set.id}/${question.id} bunpou prompt must include Furigana`,
          ).toBeGreaterThanOrEqual(1);
        }
        expect(
          stripFurigana(question.prompt),
          `${set.id}/${question.id} prompt has stray brackets`,
        ).not.toMatch(/[[\]]/);
        for (const opt of question.options) {
          expect(
            stripFurigana(opt),
            `${set.id}/${question.id} option has stray brackets`,
          ).not.toMatch(/[[\]]/);
        }
      }

      if (set.keyPoints) {
        for (const kp of set.keyPoints) {
          expect(
            stripFurigana(kp.term),
            `${set.id}/${kp.id} keyPoint term has stray brackets`,
          ).not.toMatch(/[[\]]/);
        }
      }
    }
  });

  it('validates TOEIC Part 5, Part 6, and Part 7 structural requirements', () => {
    const toeicSets = DEFAULT_READING_SETS.filter((s) => s.exam === 'TOEIC');

    for (const set of toeicSets) {
      const section = inferReadingSection(set);
      if (section === 'part5') {
        expect(set.passages, `${set.id} part5 passages`).toEqual([]);
        expect(set.questions.length, `${set.id} part5 questions`).toBe(10);
      } else if (section === 'part6') {
        expect(set.passages.length, `${set.id} part6 passages`).toBe(1);
        expect(set.questions.length, `${set.id} part6 questions`).toBe(4);
        const content = set.passages[0].content;
        expect(content).toContain('[1]');
        expect(content).toContain('[2]');
        expect(content).toContain('[3]');
        expect(content).toContain('[4]');
      } else {
        expect(section).toBe('part7');
        expect(set.passages.length, `${set.id} part7 passages`).toBeGreaterThanOrEqual(2);
        expect(set.questions.length, `${set.id} part7 questions`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('verifies all 20 Phase 5B sets have matched keyPoints, ★ star-sort questions, and Part 6 sentence insertions', () => {
    const setById = new Map(DEFAULT_READING_SETS.map((s) => [s.id, s]));
    expect(PHASE_5B_NEW_SET_IDS).toHaveLength(20);

    for (const id of PHASE_5B_NEW_SET_IDS) {
      const set = setById.get(id);
      expect(set, `Missing Phase 5B set: ${id}`).toBeDefined();
      if (!set) continue;

      const section = inferReadingSection(set);
      const questionIds = new Set(set.questions.map((q) => q.id));

      expect(set.keyPoints, `${id} must declare keyPoints`).toBeDefined();
      expect(
        set.keyPoints!.length,
        `${id} keyPoints must cover every question`,
      ).toBeGreaterThanOrEqual(set.questions.length);

      const coveredQuestionIds = new Set<string>();
      for (const kp of set.keyPoints!) {
        expect(kp.questionId, `${id}/${kp.id} must link to a questionId`).toBeTruthy();
        expect(
          questionIds.has(kp.questionId!),
          `${id}/${kp.id} questionId "${kp.questionId}" not found in set.questions`,
        ).toBe(true);
        coveredQuestionIds.add(kp.questionId!);
      }
      expect(coveredQuestionIds.size, `${id} every question must have a keyPoint`).toBe(
        set.questions.length,
      );

      if (section === 'bunpou') {
        expect(set.targetTimeSec).toBe(set.exam === 'JLPT_N3' ? 300 : 360);
        const starQuestions = set.questions.filter(
          (q) => q.prompt.includes('★') && q.prompt.includes('＿＿'),
        );
        expect(starQuestions, `${id} must contain 2 ★ star-sort questions`).toHaveLength(2);
      } else if (section === 'part5') {
        expect(set.targetTimeSec).toBe(200);
        expect(set.questions).toHaveLength(10);
      } else if (section === 'part6') {
        expect(set.targetTimeSec).toBe(240);
        const sentenceQuestions = set.questions.filter(
          (q) =>
            /sentence/i.test(q.prompt) &&
            q.options.every((opt) => opt.trim().endsWith('.')),
        );
        expect(
          sentenceQuestions.length,
          `${id} must include at least 1 full-sentence insertion question`,
        ).toBeGreaterThanOrEqual(1);
      }
    }

    // Verify Auto-Note engine uses explicit keyPoints (not fallback) on new sets
    const newBunpou = setById.get('jlpt-n2-bunpou-formal-context')!;
    expect(getSetKeyPoints(newBunpou).every((kp) => !kp.id.startsWith('fallback::'))).toBe(
      true,
    );
    const bunpouQ1 = newBunpou.questions[0];
    const wrongIdx = (bunpouQ1.answerIndex + 1) % bunpouQ1.options.length;
    const capturedJlpt = captureAutoNotes(
      newBunpou,
      { [bunpouQ1.id]: wrongIdx },
      [],
      1_700_000_000_000,
    );
    expect(capturedJlpt).toHaveLength(1);
    expect(capturedJlpt[0].term).toBe(newBunpou.keyPoints![0].term);
    expect(capturedJlpt[0].meaning).toBe(newBunpou.keyPoints![0].meaning);

    const newPart5 = setById.get('toeic-p5-speed-drill-7')!;
    const p5Q1 = newPart5.questions[0];
    const p5WrongIdx = (p5Q1.answerIndex + 1) % p5Q1.options.length;
    const capturedToeic = captureAutoNotes(
      newPart5,
      { [p5Q1.id]: p5WrongIdx },
      [],
      1_700_000_001_000,
    );
    expect(capturedToeic).toHaveLength(1);
    expect(capturedToeic[0].term).toBe('complimentary vs complementary');
    expect(capturedToeic[0].category).toBe('trap');
  });
});

describe('useWorkspaceState startup auto-merge & route initialization', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('merges all 46 built-in sets when legacy sets:v1 has only 2 sets without overwriting user edits', () => {
    const editedJlpt = {
      ...JLPT_N2_MOCK_SET,
      title: 'User Edited Custom JLPT Title',
    };
    saveToStorage(SETS_STORAGE_KEY, [editedJlpt, TOEIC_MOCK_SET]);

    const { result } = renderHook(() =>
      useWorkspaceState([JLPT_N2_MOCK_SET, TOEIC_MOCK_SET]),
    );

    expect(result.current.readingSets).toHaveLength(46);
    expect(result.current.jlptSets).toHaveLength(20);
    expect(result.current.toeicSets).toHaveLength(26);
    expect(result.current.routeJlptSets).toHaveLength(10);
    expect(result.current.routeToeicSets).toHaveLength(10);

    // User's customized version of existing set must NOT be overwritten
    const preserved = result.current.readingSets.find(
      (s) => s.id === JLPT_N2_MOCK_SET.id,
    );
    expect(preserved?.title).toBe('User Edited Custom JLPT Title');
  });

  it('selects section-matched sets and locks activePane when initialized on single-column routes', () => {
    const { result: bunpouHook } = renderHook(() =>
      useWorkspaceState([JLPT_N2_MOCK_SET, TOEIC_MOCK_SET], 'jlpt-bunpou'),
    );
    expect(bunpouHook.current.activePane).toBe('jlpt');
    expect(inferReadingSection(bunpouHook.current.activeSets.jlpt)).toBe('bunpou');
    expect(bunpouHook.current.activeSets.jlpt.passages).toEqual([]);
    expect(bunpouHook.current.routeJlptSets).toHaveLength(10);

    const { result: part5Hook } = renderHook(() =>
      useWorkspaceState([JLPT_N2_MOCK_SET, TOEIC_MOCK_SET], 'toeic-part5'),
    );
    expect(part5Hook.current.activePane).toBe('toeic');
    expect(inferReadingSection(part5Hook.current.activeSets.toeic)).toBe('part5');
    expect(part5Hook.current.activeSets.toeic.passages).toEqual([]);
    expect(part5Hook.current.routeToeicSets).toHaveLength(8);

    const { result: part6Hook } = renderHook(() =>
      useWorkspaceState([JLPT_N2_MOCK_SET, TOEIC_MOCK_SET], 'toeic-part6'),
    );
    expect(part6Hook.current.activePane).toBe('toeic');
    expect(inferReadingSection(part6Hook.current.activeSets.toeic)).toBe('part6');
    expect(part6Hook.current.routeToeicSets).toHaveLength(8);
  });
});
