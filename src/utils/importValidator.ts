import type {
  AutoNoteEntry,
  ConflictStrategy,
  ExamType,
  MistakeBankEntry,
  PassageBlock,
  QuestionItem,
  ReadingSet,
  StudyKeyPoint,
  StudyKeyPointCategory,
  StudySection,
} from '../types/reading';

export type ImportValidationResult =
  | {
      ok: true;
      sets: ReadingSet[];
      mistakes?: MistakeBankEntry[];
      notes?: AutoNoteEntry[];
    }
  | { ok: false; errors: string[] };

export interface MergeSetsResult {
  merged: ReadingSet[];
  addedCount: number;
  updatedCount: number;
  skippedCount: number;
  overwrittenIds: string[];
}

export interface MergeMistakesResult {
  merged: MistakeBankEntry[];
  addedCount: number;
  updatedCount: number;
  skippedCount: number;
}

const VALID_EXAMS = new Set<ExamType>(['JLPT_N3', 'JLPT_N2', 'JLPT_N1', 'TOEIC']);
const VALID_SECTIONS = new Set<StudySection>([
  'dokkai',
  'bunpou',
  'part5',
  'part6',
  'part7',
]);
const JLPT_SECTIONS = new Set<StudySection>(['dokkai', 'bunpou']);
const TOEIC_SECTIONS = new Set<StudySection>(['part5', 'part6', 'part7']);
const VALID_CATEGORIES = new Set<StudyKeyPointCategory>(['grammar', 'vocab', 'trap']);

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isValidExam(value: unknown): value is ExamType {
  return typeof value === 'string' && VALID_EXAMS.has(value as ExamType);
}

function isValidSection(value: unknown): value is StudySection {
  return typeof value === 'string' && VALID_SECTIONS.has(value as StudySection);
}

function isValidCategory(value: unknown): value is StudyKeyPointCategory {
  return (
    typeof value === 'string' &&
    VALID_CATEGORIES.has(value as StudyKeyPointCategory)
  );
}

function isSectionCompatibleWithExam(exam: ExamType, section: StudySection): boolean {
  return exam === 'TOEIC'
    ? TOEIC_SECTIONS.has(section)
    : JLPT_SECTIONS.has(section);
}

/**
 * Infers the StudySection for backward-compatible sets that omit `section`:
 * TOEIC defaults to 'part7'; JLPT_N3 / JLPT_N2 / JLPT_N1 default to 'dokkai'.
 */
export function inferReadingSection(
  set: Pick<ReadingSet, 'exam' | 'section'>,
): StudySection {
  if (set.section) return set.section;
  return set.exam === 'TOEIC' ? 'part7' : 'dokkai';
}

function validateMistakeEntry(
  raw: unknown,
  index: number,
  errors: string[],
): MistakeBankEntry | null {
  const prefix = `mistakes[${index}]`;
  if (!isPlainObject(raw)) {
    errors.push(`${prefix}: Phải là một object hợp lệ.`);
    return null;
  }

  const startErrLen = errors.length;
  if (!isNonEmptyString(raw.id)) errors.push(`${prefix}.id: Thiếu hoặc rỗng.`);
  if (!isNonEmptyString(raw.readingSetId)) {
    errors.push(`${prefix}.readingSetId: Thiếu hoặc rỗng.`);
  }
  if (!isNonEmptyString(raw.questionId)) {
    errors.push(`${prefix}.questionId: Thiếu hoặc rỗng.`);
  }
  if (!isValidExam(raw.exam)) {
    errors.push(`${prefix}.exam: Phải thuộc JLPT_N3 | JLPT_N2 | JLPT_N1 | TOEIC.`);
  }
  if (typeof raw.chosenIndex !== 'number' || !Number.isInteger(raw.chosenIndex) || raw.chosenIndex < 0) {
    errors.push(`${prefix}.chosenIndex: Phải là số nguyên >= 0.`);
  }
  if (typeof raw.correctIndex !== 'number' || !Number.isInteger(raw.correctIndex) || raw.correctIndex < 0) {
    errors.push(`${prefix}.correctIndex: Phải là số nguyên >= 0.`);
  }
  if (typeof raw.capturedAt !== 'number' || !Number.isFinite(raw.capturedAt)) {
    errors.push(`${prefix}.capturedAt: Phải là Unix timestamp (ms) hợp lệ.`);
  }
  if (
    raw.lastReviewedAt !== undefined &&
    (typeof raw.lastReviewedAt !== 'number' || !Number.isFinite(raw.lastReviewedAt))
  ) {
    errors.push(`${prefix}.lastReviewedAt: Phải là Unix timestamp (ms) hợp lệ.`);
  }
  if (typeof raw.intervalDays !== 'number' || !Number.isFinite(raw.intervalDays) || raw.intervalDays < 1) {
    errors.push(`${prefix}.intervalDays: Phải là số >= 1.`);
  }
  if (typeof raw.repetitions !== 'number' || !Number.isInteger(raw.repetitions) || raw.repetitions < 0) {
    errors.push(`${prefix}.repetitions: Phải là số nguyên >= 0.`);
  }
  if (typeof raw.nextReviewAt !== 'number' || !Number.isFinite(raw.nextReviewAt)) {
    errors.push(`${prefix}.nextReviewAt: Phải là Unix timestamp (ms) hợp lệ.`);
  }

  if (errors.length > startErrLen) return null;

  return {
    id: (raw.id as string).trim(),
    readingSetId: (raw.readingSetId as string).trim(),
    questionId: (raw.questionId as string).trim(),
    exam: raw.exam as ExamType,
    chosenIndex: raw.chosenIndex as number,
    correctIndex: raw.correctIndex as number,
    capturedAt: raw.capturedAt as number,
    ...(raw.lastReviewedAt !== undefined
      ? { lastReviewedAt: raw.lastReviewedAt as number }
      : {}),
    intervalDays: raw.intervalDays as number,
    repetitions: raw.repetitions as number,
    nextReviewAt: raw.nextReviewAt as number,
  };
}

function validateKeyPoints(
  rawKeyPoints: unknown,
  prefix: string,
  errors: string[],
): StudyKeyPoint[] | undefined {
  if (rawKeyPoints === undefined) return undefined;
  if (!Array.isArray(rawKeyPoints)) {
    errors.push(`${prefix}.keyPoints: Phải là một mảng nếu được cung cấp.`);
    return undefined;
  }

  const validPoints: StudyKeyPoint[] = [];
  const seenIds = new Set<string>();

  rawKeyPoints.forEach((raw, idx) => {
    const kpPrefix = `${prefix}.keyPoints[${idx}]`;
    if (!isPlainObject(raw)) {
      errors.push(`${kpPrefix}: Phải là một object hợp lệ.`);
      return;
    }

    const startErrLen = errors.length;
    const id = isNonEmptyString(raw.id) ? raw.id.trim() : '';
    if (!id) {
      errors.push(`${kpPrefix}.id: Thiếu hoặc rỗng.`);
    } else if (seenIds.has(id)) {
      errors.push(`${kpPrefix}.id: Trùng keyPoint id "${id}".`);
    } else {
      seenIds.add(id);
    }

    if (!isNonEmptyString(raw.term)) {
      errors.push(`${kpPrefix}.term: Thiếu hoặc rỗng.`);
    }
    if (!isNonEmptyString(raw.meaning)) {
      errors.push(`${kpPrefix}.meaning: Thiếu hoặc rỗng.`);
    }
    if (!isValidCategory(raw.category)) {
      errors.push(`${kpPrefix}.category: Phải thuộc grammar | vocab | trap.`);
    }
    if (raw.note !== undefined && typeof raw.note !== 'string') {
      errors.push(`${kpPrefix}.note: Phải là chuỗi ký tự nếu được cung cấp.`);
    }
    if (raw.questionId !== undefined && !isNonEmptyString(raw.questionId)) {
      errors.push(`${kpPrefix}.questionId: Không được rỗng nếu được cung cấp.`);
    }

    if (errors.length === startErrLen) {
      const trimmedNote =
        typeof raw.note === 'string' && raw.note.trim().length > 0
          ? raw.note.trim()
          : undefined;
      validPoints.push({
        id,
        term: (raw.term as string).trim(),
        meaning: (raw.meaning as string).trim(),
        category: raw.category as StudyKeyPointCategory,
        ...(trimmedNote ? { note: trimmedNote } : {}),
        ...(isNonEmptyString(raw.questionId)
          ? { questionId: raw.questionId.trim() }
          : {}),
      });
    }
  });

  return validPoints;
}

function validateAutoNoteEntry(
  raw: unknown,
  index: number,
  errors: string[],
): AutoNoteEntry | null {
  const prefix = `notes[${index}]`;
  if (!isPlainObject(raw)) {
    errors.push(`${prefix}: Phải là một object hợp lệ.`);
    return null;
  }

  const startErrLen = errors.length;
  if (!isNonEmptyString(raw.id)) errors.push(`${prefix}.id: Thiếu hoặc rỗng.`);
  const examValid = isValidExam(raw.exam);
  if (!examValid) {
    errors.push(`${prefix}.exam: Phải thuộc JLPT_N3 | JLPT_N2 | JLPT_N1 | TOEIC.`);
  }
  const sectionValid = isValidSection(raw.section);
  if (!sectionValid) {
    errors.push(
      `${prefix}.section: Phải thuộc dokkai | bunpou | part5 | part6 | part7.`,
    );
  } else if (
    examValid &&
    !isSectionCompatibleWithExam(raw.exam as ExamType, raw.section as StudySection)
  ) {
    errors.push(`${prefix}.section: Không khớp với kỳ thi ${String(raw.exam)}.`);
  }
  if (!isNonEmptyString(raw.readingSetId)) {
    errors.push(`${prefix}.readingSetId: Thiếu hoặc rỗng.`);
  }
  if (!isNonEmptyString(raw.readingSetTitle)) {
    errors.push(`${prefix}.readingSetTitle: Thiếu hoặc rỗng.`);
  }
  if (!isNonEmptyString(raw.questionId)) {
    errors.push(`${prefix}.questionId: Thiếu hoặc rỗng.`);
  }
  if (!isNonEmptyString(raw.term)) {
    errors.push(`${prefix}.term: Thiếu hoặc rỗng.`);
  }
  if (!isNonEmptyString(raw.meaning)) {
    errors.push(`${prefix}.meaning: Thiếu hoặc rỗng.`);
  }
  if (!isValidCategory(raw.category)) {
    errors.push(`${prefix}.category: Phải thuộc grammar | vocab | trap.`);
  }
  if (raw.note !== undefined && typeof raw.note !== 'string') {
    errors.push(`${prefix}.note: Phải là chuỗi ký tự nếu được cung cấp.`);
  }
  if (
    typeof raw.missCount !== 'number' ||
    !Number.isInteger(raw.missCount) ||
    raw.missCount < 1
  ) {
    errors.push(`${prefix}.missCount: Phải là số nguyên >= 1.`);
  }
  if (typeof raw.lastMissedAt !== 'number' || !Number.isFinite(raw.lastMissedAt)) {
    errors.push(`${prefix}.lastMissedAt: Phải là Unix timestamp (ms) hợp lệ.`);
  }

  if (errors.length > startErrLen) return null;

  const trimmedNote =
    typeof raw.note === 'string' && raw.note.trim().length > 0
      ? raw.note.trim()
      : undefined;

  return {
    id: (raw.id as string).trim(),
    exam: raw.exam as ExamType,
    section: raw.section as StudySection,
    readingSetId: (raw.readingSetId as string).trim(),
    readingSetTitle: (raw.readingSetTitle as string).trim(),
    questionId: (raw.questionId as string).trim(),
    term: (raw.term as string).trim(),
    meaning: (raw.meaning as string).trim(),
    category: raw.category as StudyKeyPointCategory,
    ...(trimmedNote ? { note: trimmedNote } : {}),
    missCount: raw.missCount as number,
    lastMissedAt: raw.lastMissedAt as number,
  };
}

/**
 * Validates either a raw ReadingSet[] array or an object { sets: ReadingSet[], mistakes?: unknown[] }.
 * Collects all schema errors in one pass without mutating inputs.
 */
export function validateReadingImport(rawText: string): ImportValidationResult {
  if (!rawText || rawText.trim().length === 0) {
    return { ok: false, errors: ['Nội dung JSON đang trống.'] };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Không thể phân tích cú pháp JSON.';
    return { ok: false, errors: [`Lỗi cú pháp JSON: ${detail}`] };
  }

  let rawSets: unknown;
  let rawMistakes: unknown;
  let rawNotes: unknown;

  if (Array.isArray(parsed)) {
    rawSets = parsed;
  } else if (isPlainObject(parsed)) {
    if (parsed.version !== undefined && parsed.version !== 1) {
      return {
        ok: false,
        errors: [`version: Chỉ hỗ trợ version = 1 (nhận được ${String(parsed.version)}).`],
      };
    }
    rawSets = parsed.sets;
    rawMistakes = parsed.mistakes;
    rawNotes = parsed.notes;
  } else {
    return {
      ok: false,
      errors: ['JSON phải là mảng ReadingSet[] hoặc object chứa field "sets".'],
    };
  }

  if (!Array.isArray(rawSets) || rawSets.length === 0) {
    return {
      ok: false,
      errors: ['Field "sets" phải là một mảng có ít nhất 1 bộ đề.'],
    };
  }

  const errors: string[] = [];
  const validSets: ReadingSet[] = [];
  const seenSetIds = new Set<string>();

  rawSets.forEach((item, setIdx) => {
    const prefix = `sets[${setIdx}]`;
    if (!isPlainObject(item)) {
      errors.push(`${prefix}: Phải là một object ReadingSet.`);
      return;
    }

    const startErrLen = errors.length;
    const id = isNonEmptyString(item.id) ? item.id.trim() : '';
    if (!id) {
      errors.push(`${prefix}.id: Thiếu hoặc chuỗi rỗng.`);
    } else if (seenSetIds.has(id)) {
      errors.push(`${prefix}.id: Trùng id "${id}" trong cùng payload import.`);
    } else {
      seenSetIds.add(id);
    }

    const title = isNonEmptyString(item.title) ? item.title.trim() : '';
    if (!title) {
      errors.push(`${prefix}.title: Thiếu hoặc chuỗi rỗng.`);
    }

    const examValid = isValidExam(item.exam);
    if (!examValid) {
      errors.push(
        `${prefix}.exam: Giá trị "${String(item.exam)}" không hợp lệ (chỉ chấp nhận JLPT_N3 | JLPT_N2 | JLPT_N1 | TOEIC).`,
      );
    }

    let validSection: StudySection | undefined;
    if (item.section !== undefined) {
      if (!isValidSection(item.section)) {
        errors.push(
          `${prefix}.section: Giá trị "${String(item.section)}" không hợp lệ (chỉ chấp nhận dokkai | bunpou | part5 | part6 | part7).`,
        );
      } else {
        validSection = item.section;
        if (examValid) {
          const isToeic = item.exam === 'TOEIC';
          if (isToeic && !TOEIC_SECTIONS.has(validSection)) {
            errors.push(
              `${prefix}.section: Đề TOEIC chỉ chấp nhận section thuộc part5 | part6 | part7.`,
            );
          } else if (!isToeic && !JLPT_SECTIONS.has(validSection)) {
            errors.push(
              `${prefix}.section: Đề JLPT chỉ chấp nhận section thuộc dokkai | bunpou.`,
            );
          }
        }
      }
    }

    const effectiveSection: StudySection | null =
      validSection ?? (examValid ? inferReadingSection({ exam: item.exam as ExamType }) : null);
    const allowsEmptyPassages =
      effectiveSection === 'bunpou' || effectiveSection === 'part5';

    const targetTimeSec = item.targetTimeSec;
    if (
      typeof targetTimeSec !== 'number' ||
      !Number.isFinite(targetTimeSec) ||
      targetTimeSec <= 0
    ) {
      errors.push(`${prefix}.targetTimeSec: Phải là số dương (> 0).`);
    }

    const passages: PassageBlock[] = [];
    if (!Array.isArray(item.passages) || (!allowsEmptyPassages && item.passages.length === 0)) {
      errors.push(`${prefix}.passages: Phải có ít nhất 1 đoạn văn.`);
    } else {
      const seenPassageIds = new Set<string>();
      item.passages.forEach((p, pIdx) => {
        const pPrefix = `${prefix}.passages[${pIdx}]`;
        if (!isPlainObject(p)) {
          errors.push(`${pPrefix}: Phải là một object.`);
          return;
        }
        const pId = isNonEmptyString(p.id) ? p.id.trim() : '';
        if (!pId) {
          errors.push(`${pPrefix}.id: Thiếu hoặc rỗng.`);
        } else if (seenPassageIds.has(pId)) {
          errors.push(`${pPrefix}.id: Trùng passage id "${pId}".`);
        } else {
          seenPassageIds.add(pId);
        }
        if (!isNonEmptyString(p.label)) {
          errors.push(`${pPrefix}.label: Thiếu hoặc rỗng.`);
        }
        if (!isNonEmptyString(p.content)) {
          errors.push(`${pPrefix}.content: Thiếu hoặc rỗng.`);
        }
        if (pId && isNonEmptyString(p.label) && isNonEmptyString(p.content)) {
          passages.push({
            id: pId,
            label: p.label.trim(),
            content: p.content,
          });
        }
      });
    }

    const questions: QuestionItem[] = [];
    if (!Array.isArray(item.questions) || item.questions.length === 0) {
      errors.push(`${prefix}.questions: Phải có ít nhất 1 câu hỏi.`);
    } else {
      const seenQIds = new Set<string>();
      item.questions.forEach((q, qIdx) => {
        const qPrefix = `${prefix}.questions[${qIdx}]`;
        if (!isPlainObject(q)) {
          errors.push(`${qPrefix}: Phải là một object.`);
          return;
        }
        const qId = isNonEmptyString(q.id) ? q.id.trim() : '';
        if (!qId) {
          errors.push(`${qPrefix}.id: Thiếu hoặc rỗng.`);
        } else if (seenQIds.has(qId)) {
          errors.push(`${qPrefix}.id: Trùng question id "${qId}".`);
        } else {
          seenQIds.add(qId);
        }
        if (!isNonEmptyString(q.prompt)) {
          errors.push(`${qPrefix}.prompt: Thiếu hoặc rỗng.`);
        }

        const validOptions: string[] = [];
        if (!Array.isArray(q.options) || q.options.length < 2) {
          errors.push(`${qPrefix}.options: Phải là mảng có ít nhất 2 phương án.`);
        } else {
          q.options.forEach((opt, optIdx) => {
            if (!isNonEmptyString(opt)) {
              errors.push(`${qPrefix}.options[${optIdx}]: Phương án không được rỗng.`);
            } else {
              validOptions.push(opt);
            }
          });
        }

        const optLen = Array.isArray(q.options) ? q.options.length : 0;
        if (
          typeof q.answerIndex !== 'number' ||
          !Number.isInteger(q.answerIndex) ||
          q.answerIndex < 0 ||
          q.answerIndex >= optLen
        ) {
          errors.push(
            `${qPrefix}.answerIndex: Phải là số nguyên trong khoảng [0, ${Math.max(0, optLen - 1)}].`,
          );
        }

        if (!isNonEmptyString(q.explanation)) {
          errors.push(`${qPrefix}.explanation: Thiếu hoặc rỗng.`);
        }

        if (
          qId &&
          isNonEmptyString(q.prompt) &&
          validOptions.length >= 2 &&
          validOptions.length === optLen &&
          typeof q.answerIndex === 'number' &&
          Number.isInteger(q.answerIndex) &&
          q.answerIndex >= 0 &&
          q.answerIndex < validOptions.length &&
          isNonEmptyString(q.explanation)
        ) {
          questions.push({
            id: qId,
            prompt: q.prompt,
            options: validOptions,
            answerIndex: q.answerIndex,
            explanation: q.explanation,
          });
        }
      });
    }

    const validKeyPoints = validateKeyPoints(item.keyPoints, prefix, errors);

    if (errors.length === startErrLen) {
      validSets.push({
        id,
        exam: item.exam as ExamType,
        ...(validSection ? { section: validSection } : {}),
        title,
        passages,
        questions,
        targetTimeSec: Math.round(targetTimeSec as number),
        ...(validKeyPoints !== undefined ? { keyPoints: validKeyPoints } : {}),
      });
    }
  });

  let validatedMistakes: MistakeBankEntry[] | undefined;
  if (rawMistakes !== undefined) {
    if (!Array.isArray(rawMistakes)) {
      errors.push('mistakes: Phải là một mảng nếu được cung cấp.');
    } else {
      validatedMistakes = [];
      rawMistakes.forEach((m, mIdx) => {
        const entry = validateMistakeEntry(m, mIdx, errors);
        if (entry) validatedMistakes!.push(entry);
      });
    }
  }

  let validatedNotes: AutoNoteEntry[] | undefined;
  if (rawNotes !== undefined) {
    if (!Array.isArray(rawNotes)) {
      errors.push('notes: Phải là một mảng nếu được cung cấp.');
    } else {
      validatedNotes = [];
      rawNotes.forEach((n, nIdx) => {
        const entry = validateAutoNoteEntry(n, nIdx, errors);
        if (entry) validatedNotes!.push(entry);
      });
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    sets: validSets,
    ...(validatedMistakes !== undefined ? { mistakes: validatedMistakes } : {}),
    ...(validatedNotes !== undefined ? { notes: validatedNotes } : {}),
  };
}

export function mergeReadingSets(
  existing: ReadingSet[],
  incoming: ReadingSet[],
  conflictStrategy: ConflictStrategy,
): MergeSetsResult {
  const merged = [...existing];
  const indexById = new Map<string, number>();
  merged.forEach((set, idx) => indexById.set(set.id, idx));

  let addedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;
  const overwrittenIds: string[] = [];

  for (const candidate of incoming) {
    const existingIdx = indexById.get(candidate.id);
    if (existingIdx === undefined) {
      indexById.set(candidate.id, merged.length);
      merged.push(candidate);
      addedCount += 1;
    } else if (conflictStrategy === 'overwrite') {
      merged[existingIdx] = candidate;
      updatedCount += 1;
      overwrittenIds.push(candidate.id);
    } else {
      skippedCount += 1;
    }
  }

  return { merged, addedCount, updatedCount, skippedCount, overwrittenIds };
}

/**
 * Merges imported backup mistakes using the same skip/overwrite conflict strategy
 * while dropping orphan entries whose readingSetId does not exist in mergedSets.
 */
export function mergeMistakeEntries(
  existing: MistakeBankEntry[],
  incoming: MistakeBankEntry[],
  validSetIds: ReadonlySet<string>,
  conflictStrategy: ConflictStrategy,
): MergeMistakesResult {
  const merged = existing.filter((entry) => validSetIds.has(entry.readingSetId));
  const indexById = new Map<string, number>();
  merged.forEach((entry, idx) => indexById.set(entry.id, idx));

  let addedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (const candidate of incoming) {
    if (!validSetIds.has(candidate.readingSetId)) {
      skippedCount += 1;
      continue;
    }
    const existingIdx = indexById.get(candidate.id);
    if (existingIdx === undefined) {
      indexById.set(candidate.id, merged.length);
      merged.push(candidate);
      addedCount += 1;
    } else if (conflictStrategy === 'overwrite') {
      merged[existingIdx] = candidate;
      updatedCount += 1;
    } else {
      skippedCount += 1;
    }
  }

  return { merged, addedCount, updatedCount, skippedCount };
}

export const SAMPLE_IMPORT_JSON = JSON.stringify(
  {
    version: 1,
    sets: [
      {
        id: 'jlpt-n3-library-notice',
        exam: 'JLPT_N3',
        title: '図書館[としょかん]の開館時間[かいかんじかん]変更[へんこう]のお知[し]らせ',
        targetTimeSec: 180,
        passages: [
          {
            id: 'n3-lib-p1',
            label: 'お知[し]らせ',
            content:
              '来月[らいげつ]の一日[ついたち]から、市民[しみん]図書館[としょかん]の平日[へいじつ]の閉館[へいかん]時間[じかん]が午後[ごご]7時[じ]から午後[ごご]8時[じ]に延長[えんちょう]されます。ただし、返却[へんきゃく]カウンターの受付[うけつけ]は7時[じ]45分[ふん]までとなりますのでご注意[ちゅうい]ください。',
          },
        ],
        questions: [
          {
            id: 'n3-lib-q1',
            prompt: '来月[らいげつ]から平日[へいじつ]に本[ほん]を返[かえ]す場合[ばあい]、何時[なんじ]までにカウンターへ行[い]く必要[ひつよう]があるか。',
            options: [
              '午後[ごご]7時[じ]まで',
              '午後[ごご]7時[じ]45分[ふん]まで',
              '午後[ごご]8時[じ]まで',
              '午後[ごご]8時[じ]45分[ふん]まで',
            ],
            answerIndex: 1,
            explanation:
              'Dù giờ đóng cửa kéo dài tới 8 giờ tối, quầy trả sách (返却カウンター) chỉ nhận đến 7:45 tối.',
          },
        ],
      },
      {
        id: 'toeic-p7-office-shuttle',
        exam: 'TOEIC',
        title: 'Employee Shuttle Route Update',
        targetTimeSec: 180,
        passages: [
          {
            id: 'toeic-shuttle-p1',
            label: 'Memo',
            content:
              'MEMO — To: All Headquarters Staff\nFrom: Facilities Team\n\nStarting Monday, May 12, the morning express shuttle from Central Station will depart at 7:40 A.M. instead of 7:55 A.M. to avoid bridge construction delays. Staff who need the 8:15 A.M. local bus must reserve a seat via the intranet by 5:00 P.M. the previous business day.',
          },
        ],
        questions: [
          {
            id: 'toeic-shuttle-q1',
            prompt: 'Why is the morning express shuttle departing earlier starting May 12?',
            options: [
              'To pick up staff at an additional station',
              'To bypass traffic caused by bridge repairs',
              'To replace the 8:15 A.M. local bus service',
              'To match new intranet reservation hours',
            ],
            answerIndex: 1,
            explanation:
              'Paraphrase: "avoid bridge construction delays" tương đương "bypass traffic caused by bridge repairs".',
          },
        ],
      },
    ],
  },
  null,
  2,
);
