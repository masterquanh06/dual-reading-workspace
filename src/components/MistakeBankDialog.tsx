import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronUp,
  Clock,
  Info,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import type {
  ExamFilter,
  FuriganaMode,
  MistakeBankEntry,
  ReadingSet,
} from '../types/reading';
import { stripFurigana } from '../utils/furigana';
import { applyReviewResult, getDueMistakes } from '../utils/srs';
import { FuriganaText } from './FuriganaText';

interface MistakeBankDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  mistakes: MistakeBankEntry[];
  readingSets: ReadingSet[];
  furiganaMode: FuriganaMode;
  nowMs: number;
  onReviewMistake: (entryId: string, isCorrect: boolean) => void;
  onRemoveMistake: (entryId: string) => void;
}

const TOEIC_LETTERS = ['A', 'B', 'C', 'D', 'E'];

function formatDateVi(tsMs: number): string {
  return new Date(tsMs).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function MistakeBankDialog({
  isOpen,
  onOpenChange,
  mistakes,
  readingSets,
  furiganaMode,
  nowMs,
  onReviewMistake,
  onRemoveMistake,
}: MistakeBankDialogProps) {
  const [examFilter, setExamFilter] = useState<ExamFilter>('ALL');
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [reviewOutcome, setReviewOutcome] = useState<{
    isCorrect: boolean;
    nextIntervalDays: number;
    nextRepetitions: number;
  } | null>(null);
  const [showPassage, setShowPassage] = useState(false);
  const [passageTabId, setPassageTabId] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setActiveEntryId(null);
      setSelectedOption(null);
      setReviewOutcome(null);
      setShowPassage(false);
    }
  }, [isOpen]);

  const setsById = useMemo(() => {
    const map = new Map<string, ReadingSet>();
    for (const s of readingSets) map.set(s.id, s);
    return map;
  }, [readingSets]);

  const dueEntries = useMemo(
    () => getDueMistakes(mistakes, nowMs, examFilter),
    [mistakes, nowMs, examFilter],
  );

  const upcomingEntries = useMemo(
    () =>
      mistakes
        .filter((entry) => {
          if (entry.nextReviewAt <= nowMs) return false;
          if (examFilter === 'ALL') return true;
          return examFilter === 'TOEIC'
            ? entry.exam === 'TOEIC'
            : entry.exam !== 'TOEIC';
        })
        .sort((a, b) => a.nextReviewAt - b.nextReviewAt),
    [mistakes, nowMs, examFilter],
  );

  const activeEntry = useMemo(
    () =>
      activeEntryId
        ? mistakes.find((m) => m.id === activeEntryId) ?? null
        : null,
    [activeEntryId, mistakes],
  );

  const activeContext = useMemo(() => {
    if (!activeEntry) return null;
    const set = setsById.get(activeEntry.readingSetId) ?? null;
    const question =
      set?.questions.find((q) => q.id === activeEntry.questionId) ?? null;
    return { set, question };
  }, [activeEntry, setsById]);

  const startReview = useCallback(
    (entry: MistakeBankEntry) => {
      const set = setsById.get(entry.readingSetId);
      setActiveEntryId(entry.id);
      setSelectedOption(null);
      setReviewOutcome(null);
      setShowPassage(false);
      setPassageTabId(set?.passages[0]?.id ?? '');
    },
    [setsById],
  );

  const exitReview = useCallback(() => {
    setActiveEntryId(null);
    setSelectedOption(null);
    setReviewOutcome(null);
    setShowPassage(false);
  }, []);

  const handleCheckReview = useCallback(() => {
    if (!activeEntry || !activeContext?.question || selectedOption === null) return;
    const isCorrect = selectedOption === activeContext.question.answerIndex;
    const preview = applyReviewResult(activeEntry, isCorrect, Date.now());
    onReviewMistake(activeEntry.id, isCorrect);
    setReviewOutcome({
      isCorrect,
      nextIntervalDays: preview.intervalDays,
      nextRepetitions: preview.repetitions,
    });
  }, [activeEntry, activeContext, selectedOption, onReviewMistake]);

  const handleNextDue = useCallback(() => {
    const next = dueEntries.find((e) => e.id !== activeEntryId);
    if (next) {
      startReview(next);
    } else {
      exitReview();
    }
  }, [dueEntries, activeEntryId, startReview, exitReview]);

  const handleFilterChange = useCallback((value: string) => {
    if (value === 'ALL' || value === 'JLPT' || value === 'TOEIC') {
      setExamFilter(value);
    }
  }, []);

  const renderEntryCard = (entry: MistakeBankEntry, isDue: boolean) => {
    const set = setsById.get(entry.readingSetId);
    const question = set?.questions.find((q) => q.id === entry.questionId);
    const isJlpt = entry.exam !== 'TOEIC';
    const isOrphaned = !set || !question;

    return (
      <li
        key={entry.id}
        data-testid={`mistake-item-${entry.questionId}`}
        className="rounded-lg border border-stone-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors hover:border-stone-300"
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0">
              <Badge
                variant={isJlpt ? 'purple' : 'teal'}
                label={isJlpt ? entry.exam.replace('_', ' ') : 'TOEIC'}
              />
            </span>
            <span
              className={`truncate text-xs font-medium text-stone-600 ${
                isJlpt ? 'font-jp' : ''
              }`}
            >
              {set ? stripFurigana(set.title) : entry.readingSetId}
            </span>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              isDue
                ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            <Clock size={11} aria-hidden="true" />
            {isDue
              ? `Đến hạn · Bậc ${entry.repetitions} (${entry.intervalDays} ngày)`
              : `Ôn lại: ${formatDateVi(entry.nextReviewAt)} · Bậc ${entry.repetitions}`}
          </span>
        </div>

        {isOrphaned ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
            <span>
              Đề hoặc câu hỏi gốc đã thay đổi sau khi ghi đè bộ đề nên không thể mở lại.
            </span>
            <Button
              size="sm"
              variant="destructive"
              label="Xóa khỏi sổ"
              icon={<Trash2 size={13} />}
              onClick={() => onRemoveMistake(entry.id)}
            />
          </div>
        ) : (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p
              className={`flex-1 text-sm text-stone-900 ${
                isJlpt ? 'font-jp jp-question-prose' : 'leading-snug'
              }`}
            >
              {isJlpt ? (
                <FuriganaText text={question.prompt} mode={furiganaMode} />
              ) : (
                question.prompt
              )}
            </p>
            <div className="flex shrink-0 items-center gap-1.5">
              {isDue && (
                <Button
                  size="sm"
                  variant="primary"
                  label="Ôn ngay"
                  onClick={() => startReview(entry)}
                />
              )}
              <Button
                size="sm"
                variant="ghost"
                label="Xóa"
                icon={<Trash2 size={13} />}
                onClick={() => onRemoveMistake(entry.id)}
              />
            </div>
          </div>
        )}
      </li>
    );
  };

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      width="min(740px, calc(100vw - 24px))"
      maxHeight="86dvh"
      padding={0}
      purpose="info"
    >
      <div className="flex max-h-[86dvh] flex-col overflow-hidden bg-[#F7F5F0] text-stone-900">
        <div className="shrink-0 border-b border-stone-200 bg-white px-4 pt-3.5 pb-3 sm:px-5 sm:pt-4 sm:pb-3">
          <DialogHeader
            title="Sổ lỗi sai (Mistake Bank · SRS)"
            subtitle="Chu kỳ giãn cách 1 → 3 → 7 → 14 → 30 ngày cho các câu làm sai."
            hasDivider={false}
            onOpenChange={onOpenChange}
          />
        </div>

        {activeEntry ? (
          <>
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/90 px-4 py-2 sm:px-5">
              <Button
                size="sm"
                variant="ghost"
                label="Quay lại danh sách"
                icon={<ArrowLeft size={14} />}
                onClick={exitReview}
              />

              {activeContext?.set && activeContext.set.passages.length > 0 && (
                <Button
                  size="sm"
                  variant="secondary"
                  label={showPassage ? 'Ẩn đoạn văn gốc' : 'Xem đoạn văn gốc'}
                  icon={
                    showPassage ? (
                      <ChevronUp size={14} />
                    ) : (
                      <BookOpen size={14} />
                    )
                  }
                  onClick={() => setShowPassage((prev) => !prev)}
                />
              )}
            </div>

            <div className="reading-scroll flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">

            {!activeContext?.set || !activeContext.question ? (
              <Banner
                status="warning"
                title="Câu hỏi gốc không còn tồn tại"
                description="Bộ đề chứa câu hỏi này có thể đã bị ghi đè. Bạn có thể xóa mục này khỏi sổ lỗi sai."
                endContent={
                  <Button
                    size="sm"
                    variant="destructive"
                    label="Xóa khỏi sổ"
                    onClick={() => {
                      onRemoveMistake(activeEntry.id);
                      exitReview();
                    }}
                  />
                }
              />
            ) : (
              <>
                {showPassage && activeContext.set.passages.length > 0 && (
                  <div
                    data-testid="mistake-passage-drawer"
                    className="rounded-lg border border-stone-200 bg-white"
                  >
                    <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50/70 px-3 py-1.5">
                      {activeContext.set.passages.length > 1 ? (
                        <TabList
                          size="sm"
                          value={
                            passageTabId || activeContext.set.passages[0].id
                          }
                          onChange={setPassageTabId}
                        >
                          {activeContext.set.passages.map((p) => (
                            <Tab key={p.id} value={p.id} label={p.label} />
                          ))}
                        </TabList>
                      ) : (
                        <span className="text-xs font-semibold text-stone-700 font-jp">
                          {stripFurigana(activeContext.set.passages[0].label)}
                        </span>
                      )}
                      <span className="text-[11px] font-medium text-stone-400">
                        Đoạn văn gốc
                      </span>
                    </div>
                    <div className="reading-scroll max-h-56 overflow-y-auto px-4 py-3">
                      {(() => {
                        const targetPassage =
                          activeContext.set.passages.find(
                            (p) => p.id === passageTabId,
                          ) ?? activeContext.set.passages[0];
                        const isJlpt = activeContext.set.exam !== 'TOEIC';
                        return (
                          <div
                            className={
                              isJlpt
                                ? 'font-jp jp-reading-prose whitespace-pre-wrap text-[15.5px] text-stone-900'
                                : 'whitespace-pre-wrap text-sm leading-relaxed text-stone-900'
                            }
                          >
                            <FuriganaText
                              text={targetPassage.content}
                              mode={isJlpt ? furiganaMode : 'hide'}
                            />
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}

                <div className="rounded-lg border border-stone-200 bg-white p-4">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        activeContext.set.exam === 'TOEIC' ? 'teal' : 'purple'
                      }
                      label={
                        activeContext.set.exam === 'TOEIC'
                          ? 'TOEIC'
                          : activeContext.set.exam.replace('_', ' ')
                      }
                    />
                    <span className="text-xs text-stone-500">
                      {stripFurigana(activeContext.set.title)}
                    </span>
                  </div>

                  <p
                    className={`mb-3 text-sm font-medium text-stone-900 ${
                      activeContext.set.exam !== 'TOEIC'
                        ? 'font-jp jp-question-prose'
                        : 'leading-snug'
                    }`}
                  >
                    {activeContext.set.exam !== 'TOEIC' ? (
                      <FuriganaText
                        text={activeContext.question.prompt}
                        mode={furiganaMode}
                      />
                    ) : (
                      activeContext.question.prompt
                    )}
                  </p>

                  <div
                    role="radiogroup"
                    aria-label="Chọn đáp án ôn tập"
                    className="space-y-2"
                  >
                    {activeContext.question.options.map((opt, idx) => {
                      const isJlpt = activeContext.set!.exam !== 'TOEIC';
                      const isSelected = selectedOption === idx;
                      const isAnswer =
                        activeContext.question!.answerIndex === idx;
                      const locked = reviewOutcome !== null;
                      const marker = isJlpt
                        ? String(idx + 1)
                        : (TOEIC_LETTERS[idx] ?? String(idx + 1));

                      let stateCls =
                        'border-stone-200 bg-white text-stone-800 hover:border-stone-300 hover:bg-stone-50';
                      let markerCls = 'bg-stone-100 text-stone-600';

                      if (!locked && isSelected) {
                        stateCls = isJlpt
                          ? 'border-indigo-600 bg-indigo-50/70 text-stone-900'
                          : 'border-teal-700 bg-teal-50/70 text-stone-900';
                        markerCls = isJlpt
                          ? 'bg-indigo-700 text-white'
                          : 'bg-teal-700 text-white';
                      } else if (locked && isAnswer) {
                        stateCls =
                          'border-emerald-600 bg-emerald-50/80 text-emerald-950';
                        markerCls = 'bg-emerald-700 text-white';
                      } else if (locked && isSelected && !isAnswer) {
                        stateCls = 'border-rose-500 bg-rose-50/80 text-rose-950';
                        markerCls = 'bg-rose-700 text-white';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={locked}
                          onClick={() => setSelectedOption(idx)}
                          className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-md border px-3 py-2 text-left text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                            locked ? 'cursor-default' : 'cursor-pointer'
                          } ${stateCls}`}
                        >
                          <span
                            className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${markerCls}`}
                          >
                            {marker}
                          </span>
                          <span
                            className={`flex-1 ${
                              isJlpt
                                ? 'font-jp jp-question-prose'
                                : 'leading-relaxed'
                            }`}
                          >
                            {isJlpt ? (
                              <FuriganaText text={opt} mode={furiganaMode} />
                            ) : (
                              opt
                            )}
                          </span>
                          {locked && isAnswer && (
                            <CheckCircle2
                              size={16}
                              className="mt-0.5 shrink-0 text-emerald-700"
                              aria-label="Đáp án đúng"
                            />
                          )}
                          {locked && isSelected && !isAnswer && (
                            <XCircle
                              size={16}
                              className="mt-0.5 shrink-0 text-rose-700"
                              aria-label="Đáp án sai"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {reviewOutcome ? (
                    <div className="mt-4 space-y-3">
                      <Banner
                        status={reviewOutcome.isCorrect ? 'success' : 'error'}
                        title={
                          reviewOutcome.isCorrect
                            ? `Chính xác! Lịch ôn tiếp theo sau ${reviewOutcome.nextIntervalDays} ngày (Bậc ${reviewOutcome.nextRepetitions}).`
                            : 'Chưa đúng — đã đặt lại chu kỳ SRS về 1 ngày.'
                        }
                      />

                      <div className="flex items-start gap-2 rounded-md border-l-3 border-stone-400 bg-stone-50 px-3 py-2">
                        <Info
                          size={15}
                          className="mt-0.5 shrink-0 text-stone-500"
                          aria-hidden="true"
                        />
                        <p className="text-[13px] leading-relaxed text-stone-700">
                          {activeContext.question.explanation}
                        </p>
                      </div>

                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="primary"
                          label={
                            dueEntries.some((e) => e.id !== activeEntryId)
                              ? 'Câu đến hạn tiếp theo'
                              : 'Hoàn tất ôn tập'
                          }
                          onClick={handleNextDue}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 flex justify-end">
                      <Button
                        size="sm"
                        variant="primary"
                        label="Kiểm tra đáp án"
                        isDisabled={selectedOption === null}
                        onClick={handleCheckReview}
                      />
                    </div>
                  )}
                </div>
              </>
            )}
            </div>
          </>
        ) : (
          <>
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/90 px-4 py-2.5 sm:px-5">
              <SegmentedControl
                size="sm"
                label="Lọc sổ lỗi sai theo kỳ thi"
                value={examFilter}
                onChange={handleFilterChange}
              >
                <SegmentedControlItem value="ALL" label="Tất cả" />
                <SegmentedControlItem value="JLPT" label="JLPT" />
                <SegmentedControlItem value="TOEIC" label="TOEIC" />
              </SegmentedControl>

              <div className="flex items-center gap-1.5 text-xs">
                <span
                  className={`font-semibold ${
                    dueEntries.length > 0 ? 'text-amber-700' : 'text-stone-700'
                  }`}
                >
                  {dueEntries.length} đến hạn
                </span>
                <span className="text-stone-300">·</span>
                <span className="text-stone-500">
                  {dueEntries.length + upcomingEntries.length} tổng
                </span>
              </div>
            </div>

            <div className="reading-scroll flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
              {dueEntries.length === 0 ? (
                <div className="flex min-h-[210px] flex-col items-center justify-center rounded-xl border border-dashed border-stone-300/90 bg-white px-6 py-8 text-center">
                  <div
                    className={`mb-3 flex h-11 w-11 items-center justify-center rounded-full ${
                      upcomingEntries.length > 0
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {upcomingEntries.length > 0 ? (
                      <CheckCircle2 size={20} aria-hidden="true" />
                    ) : (
                      <BookMarked size={20} aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-sm font-semibold text-stone-800">
                    {mistakes.length === 0
                      ? 'Chưa có lỗi sai nào được ghi nhận'
                      : upcomingEntries.length > 0
                        ? 'Bạn đã hoàn thành hết lượt ôn hôm nay'
                        : 'Không có câu nào đến hạn ôn trong mục này'}
                  </p>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-stone-500">
                    {mistakes.length === 0
                      ? 'Khi bạn chọn sai và bấm Nộp bài ở cột JLPT hoặc TOEIC, các câu sai sẽ tự động được lưu tại đây để ôn lại theo lịch SRS.'
                      : upcomingEntries.length > 0
                        ? 'Các câu đã ôn đúng được lên lịch nhắc lại ở danh sách phía dưới.'
                        : 'Hãy chuyển bộ lọc khác hoặc hoàn thành thêm bài đọc để hệ thống ghi nhận lỗi cần ôn.'}
                  </p>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {dueEntries.map((entry) => renderEntryCard(entry, true))}
                </ul>
              )}

              {upcomingEntries.length > 0 && (
                <div className="space-y-2 border-t border-stone-200 pt-3.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    Đã lên lịch sắp tới ({upcomingEntries.length})
                  </h3>
                  <ul className="space-y-2 opacity-85">
                    {upcomingEntries.map((entry) => renderEntryCard(entry, false))}
                  </ul>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
