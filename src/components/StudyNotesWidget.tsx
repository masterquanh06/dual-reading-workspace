import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  NotebookPen,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import type {
  AutoNoteEntry,
  ExamFilter,
  FuriganaMode,
  PaneKey,
  PaneSessionState,
  ReadingSet,
  StudyKeyPoint,
  StudyKeyPointCategory,
  StudySection,
} from '../types/reading';
import type { WorkspaceRouteMeta } from '../utils/router';
import { stripFurigana } from '../utils/furigana';
import { inferReadingSection } from '../utils/importValidator';
import { filterAndSortAutoNotes, getSetKeyPoints } from '../utils/autoNotes';
import { FuriganaText } from './FuriganaText';

interface StudyNotesWidgetProps {
  isOpen: boolean;
  isDisabled?: boolean;
  onOpen: () => void;
  onOpenChange: (isOpen: boolean) => void;
  routeMeta: WorkspaceRouteMeta;
  activeSets: Record<PaneKey, ReadingSet>;
  panes: Record<PaneKey, PaneSessionState>;
  furiganaMode: FuriganaMode;
  autoNotes: AutoNoteEntry[];
  onDeleteNote: (id: string) => void;
  onClearNotes: () => void;
}

type WidgetTab = 'keypoints' | 'autonotes';

const SECTION_LABELS: Record<StudySection, string> = {
  dokkai: 'Dokkai',
  bunpou: 'Bunpou',
  part5: 'Part 5',
  part6: 'Part 6',
  part7: 'Part 7',
};

const CATEGORY_META: Record<
  StudyKeyPointCategory,
  { label: string; badgeCls: string }
> = {
  grammar: {
    label: 'Ngữ pháp',
    badgeCls: 'bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200/80',
  },
  vocab: {
    label: 'Từ vựng',
    badgeCls: 'bg-teal-50 text-teal-800 ring-1 ring-teal-200/80',
  },
  trap: {
    label: 'Bẫy đề',
    badgeCls: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80',
  },
};

function formatDateVi(tsMs: number): string {
  return new Date(tsMs).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function isSpoilerSensitive(set: ReadingSet, submitted: boolean): boolean {
  if (submitted) return false;
  const section = inferReadingSection(set);
  return section === 'bunpou' || section === 'part5';
}

export function StudyNotesWidget({
  isOpen,
  isDisabled = false,
  onOpen,
  onOpenChange,
  routeMeta,
  activeSets,
  panes,
  furiganaMode,
  autoNotes,
  onDeleteNote,
  onClearNotes,
}: StudyNotesWidgetProps) {
  const [activeTab, setActiveTab] = useState<WidgetTab>('keypoints');
  const [examFilter, setExamFilter] = useState<ExamFilter>('ALL');
  const [revealedSetIds, setRevealedSetIds] = useState<Record<string, boolean>>({});
  const [confirmClear, setConfirmClear] = useState(false);

  // Reset spoiler reveals & inline clear confirm whenever dialog closes or active sets change
  useEffect(() => {
    if (!isOpen) {
      setRevealedSetIds({});
      setConfirmClear(false);
    }
  }, [isOpen]);

  useEffect(() => {
    setRevealedSetIds({});
  }, [activeSets.jlpt.id, activeSets.toeic.id]);

  const visibleGroups = useMemo(() => {
    if (routeMeta.mode === 'single') {
      const pane: PaneKey = routeMeta.pane === 'toeic' ? 'toeic' : 'jlpt';
      return [
        {
          pane,
          set: activeSets[pane],
          session: panes[pane],
        },
      ];
    }
    return [
      { pane: 'jlpt' as const, set: activeSets.jlpt, session: panes.jlpt },
      { pane: 'toeic' as const, set: activeSets.toeic, session: panes.toeic },
    ];
  }, [routeMeta.mode, routeMeta.pane, activeSets, panes]);

  const filteredNotes = useMemo(
    () => filterAndSortAutoNotes(autoNotes, examFilter),
    [autoNotes, examFilter],
  );

  const handleTabChange = useCallback((value: string) => {
    if (value === 'keypoints' || value === 'autonotes') {
      setActiveTab(value);
      setConfirmClear(false);
    }
  }, []);

  const handleFilterChange = useCallback((value: string) => {
    if (value === 'ALL' || value === 'JLPT' || value === 'TOEIC') {
      setExamFilter(value);
    }
  }, []);

  const handleRevealSet = useCallback((setId: string) => {
    setRevealedSetIds((prev) => ({ ...prev, [setId]: true }));
  }, []);

  const renderKeyPointCard = (
    kp: StudyKeyPoint,
    isJlpt: boolean,
    index: number,
  ) => {
    const cat = CATEGORY_META[kp.category];
    return (
      <li
        key={kp.id}
        data-testid={`keypoint-item-${kp.questionId ?? index}`}
        className="rounded-lg border border-stone-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
      >
        <div className="mb-1.5 flex flex-wrap items-start justify-between gap-2">
          <div
            className={`min-w-0 flex-1 text-sm font-semibold text-stone-900 ${
              isJlpt ? 'font-jp jp-question-prose' : 'leading-snug'
            }`}
          >
            {isJlpt ? (
              <FuriganaText text={kp.term} mode={furiganaMode} />
            ) : (
              kp.term
            )}
          </div>
          <span
            className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${cat.badgeCls}`}
          >
            {cat.label}
          </span>
        </div>

        <p className="text-[13px] leading-relaxed text-stone-700">{kp.meaning}</p>

        {kp.note && (
          <div className="mt-2 flex items-start gap-1.5 rounded-md border-l-2 border-amber-400 bg-amber-50/70 px-2.5 py-1.5 text-xs leading-relaxed text-amber-950">
            <AlertTriangle
              size={13}
              className="mt-0.5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <span>{kp.note}</span>
          </div>
        )}
      </li>
    );
  };

  const fabAriaLabel =
    autoNotes.length > 0
      ? `Mở trọng tâm đề và sổ Auto-Note (${autoNotes.length} ghi chú đã lưu)`
      : 'Mở trọng tâm đề và sổ Auto-Note';

  return (
    <>
      <button
        type="button"
        disabled={isDisabled}
        onClick={onOpen}
        aria-label={
          isDisabled
            ? 'Sổ Auto-Note bị khóa trong Chế độ Phòng thi'
            : fabAriaLabel
        }
        title={
          isDisabled
            ? 'Đã khóa trong Chế độ Phòng thi'
            : 'Trọng tâm đề & Auto-Note'
        }
        data-testid="study-notes-fab"
        className="fixed bottom-16 right-4 z-30 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-stone-700/80 bg-stone-900 text-white shadow-lg transition-all hover:bg-stone-800 hover:shadow-xl active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-stone-900 disabled:active:scale-100"
      >
        <NotebookPen size={20} aria-hidden="true" />
        {autoNotes.length > 0 && (
          <span
            aria-hidden="true"
            data-testid="study-notes-badge"
            className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-bold leading-none text-white ring-2 ring-white"
          >
            {autoNotes.length > 99 ? '99+' : autoNotes.length}
          </span>
        )}
      </button>

      <Dialog
        isOpen={isOpen && !isDisabled}
        onOpenChange={onOpenChange}
        width="min(740px, calc(100vw - 24px))"
        maxHeight="86dvh"
        padding={0}
        purpose="info"
      >
        <div className="flex max-h-[86dvh] flex-col overflow-hidden bg-[#F7F5F0] text-stone-900">
          <div className="shrink-0 border-b border-stone-200 bg-white px-4 pt-3.5 pb-3 sm:px-5 sm:pt-4 sm:pb-3">
            <DialogHeader
              title="Trọng tâm đề & Sổ Auto-Note"
              subtitle="Tổng hợp ngữ pháp/từ vựng trọng tâm của đề đang mở và tự động ghi chú các câu chọn sai."
              hasDivider={false}
              onOpenChange={onOpenChange}
            />
          </div>

          <div className="shrink-0 border-b border-stone-200 bg-white px-4 py-1.5 sm:px-5">
            <TabList size="sm" value={activeTab} onChange={handleTabChange}>
              <Tab
                value="keypoints"
                label="Trọng tâm đề này"
                data-testid="notes-tab-keypoints"
              />
              <Tab
                value="autonotes"
                label={
                  autoNotes.length > 0
                    ? `Tự động note (${autoNotes.length})`
                    : 'Tự động note khi sai'
                }
                data-testid="notes-tab-autonotes"
              />
            </TabList>
          </div>

          {activeTab === 'keypoints' ? (
            <div className="reading-scroll flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
              {visibleGroups.map(({ pane, set, session }) => {
                const isJlpt = set.exam !== 'TOEIC';
                const section = inferReadingSection(set);
                const gated =
                  isSpoilerSensitive(set, session.submitted) &&
                  !revealedSetIds[set.id];
                const points = getSetKeyPoints(set);
                const hasExplicit = Boolean(set.keyPoints && set.keyPoints.length > 0);

                return (
                  <section
                    key={`${pane}-${set.id}`}
                    data-testid={`keypoints-group-${pane}`}
                    className="space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0">
                          <Badge
                            variant={isJlpt ? 'purple' : 'teal'}
                            label={
                              isJlpt ? set.exam.replace('_', ' ') : 'TOEIC'
                            }
                          />
                        </span>
                        <span className="shrink-0 rounded bg-stone-200/80 px-1.5 py-0.5 text-[11px] font-medium text-stone-700">
                          {SECTION_LABELS[section]}
                        </span>
                        <h3
                          className={`truncate text-xs font-semibold text-stone-800 ${
                            isJlpt ? 'font-jp' : ''
                          }`}
                        >
                          {stripFurigana(set.title)}
                        </h3>
                      </div>
                      <span className="shrink-0 text-[11px] text-stone-500">
                        {points.length} mục
                        {!hasExplicit && !gated ? ' · Trích từ giải thích' : ''}
                      </span>
                    </div>

                    {gated ? (
                      <div
                        data-testid={`spoiler-gate-${set.id}`}
                        className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-amber-300 bg-amber-50/50 px-5 py-6 text-center"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                          <EyeOff size={18} aria-hidden="true" />
                        </div>
                        <p className="max-w-md text-xs leading-relaxed text-stone-700">
                          Trọng tâm bài {SECTION_LABELS[section]} gắn trực tiếp với
                          đáp án từng câu. Nộp bài để mở tự động hoặc bấm xem trước
                          bên dưới.
                        </p>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Eye size={14} />}
                          label="Đang làm bài — Bấm để xem trọng tâm (có thể lộ đáp án)"
                          onClick={() => handleRevealSet(set.id)}
                          data-testid={`reveal-keypoints-${set.id}`}
                        />
                      </div>
                    ) : (
                      <ul className="space-y-2.5">
                        {points.map((kp, idx) =>
                          renderKeyPointCard(kp, isJlpt, idx),
                        )}
                      </ul>
                    )}
                  </section>
                );
              })}
            </div>
          ) : (
            <>
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/90 px-4 py-2.5 sm:px-5">
                <SegmentedControl
                  size="sm"
                  label="Lọc Auto-Note theo kỳ thi"
                  value={examFilter}
                  onChange={handleFilterChange}
                >
                  <SegmentedControlItem value="ALL" label="Tất cả" />
                  <SegmentedControlItem value="JLPT" label="JLPT" />
                  <SegmentedControlItem value="TOEIC" label="TOEIC" />
                </SegmentedControl>

                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-stone-600">
                    {filteredNotes.length} ghi chú
                  </span>
                  {autoNotes.length > 0 &&
                    (confirmClear ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="destructive"
                          label="Xác nhận xóa hết"
                          onClick={() => {
                            onClearNotes();
                            setConfirmClear(false);
                          }}
                          data-testid="confirm-clear-autonotes-btn"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          label="Hủy"
                          onClick={() => setConfirmClear(false)}
                        />
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        label="Xóa tất cả"
                        icon={<Trash2 size={13} />}
                        onClick={() => setConfirmClear(true)}
                        data-testid="clear-autonotes-btn"
                      />
                    ))}
                </div>
              </div>

              <div className="reading-scroll flex-1 overflow-y-auto p-4 sm:p-5">
                {filteredNotes.length === 0 ? (
                  <div className="flex min-h-[210px] flex-col items-center justify-center rounded-xl border border-dashed border-stone-300/90 bg-white px-6 py-8 text-center">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-stone-100 text-stone-500">
                      <Sparkles size={20} aria-hidden="true" />
                    </div>
                    <p className="text-sm font-semibold text-stone-800">
                      {autoNotes.length === 0
                        ? 'Chưa có ghi chú tự động nào'
                        : 'Không có ghi chú nào trong mục này'}
                    </p>
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-stone-500">
                      {autoNotes.length === 0
                        ? 'Khi bạn chọn sai một câu và bấm Nộp bài, ngữ pháp hoặc từ vựng trọng tâm của câu đó sẽ tự động được ghi nhận tại đây.'
                        : 'Hãy chuyển bộ lọc khác hoặc tiếp tục luyện tập để hệ thống tích lũy các điểm hay nhầm.'}
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5" data-testid="autonotes-list">
                    {filteredNotes.map((entry) => {
                      const isJlpt = entry.exam !== 'TOEIC';
                      const cat = CATEGORY_META[entry.category];

                      return (
                        <li
                          key={entry.id}
                          data-testid={`auto-note-item-${entry.questionId}`}
                          className="rounded-lg border border-stone-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors hover:border-stone-300"
                        >
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge
                                variant={isJlpt ? 'purple' : 'teal'}
                                label={
                                  isJlpt
                                    ? entry.exam.replace('_', ' ')
                                    : 'TOEIC'
                                }
                              />
                              <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-stone-600">
                                {SECTION_LABELS[entry.section]}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${cat.badgeCls}`}
                              >
                                {cat.label}
                              </span>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <span
                                data-testid={`auto-note-miss-${entry.questionId}`}
                                className="inline-flex items-center rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-800 ring-1 ring-rose-200/80"
                              >
                                Sai x{entry.missCount}
                              </span>
                              <Button
                                size="sm"
                                variant="ghost"
                                label="Xóa"
                                icon={<Trash2 size={13} />}
                                onClick={() => onDeleteNote(entry.id)}
                                data-testid={`delete-autonote-${entry.questionId}`}
                              />
                            </div>
                          </div>

                          <div
                            className={`mb-1 text-sm font-semibold text-stone-900 ${
                              isJlpt ? 'font-jp jp-question-prose' : 'leading-snug'
                            }`}
                          >
                            {isJlpt ? (
                              <FuriganaText
                                text={entry.term}
                                mode={furiganaMode}
                              />
                            ) : (
                              entry.term
                            )}
                          </div>

                          <p className="text-[13px] leading-relaxed text-stone-700">
                            {entry.meaning}
                          </p>

                          {entry.note && (
                            <div className="mt-2 flex items-start gap-1.5 rounded-md border-l-2 border-amber-400 bg-amber-50/70 px-2.5 py-1.5 text-xs leading-relaxed text-amber-950">
                              <AlertTriangle
                                size={13}
                                className="mt-0.5 shrink-0 text-amber-600"
                                aria-hidden="true"
                              />
                              <span>{entry.note}</span>
                            </div>
                          )}

                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2 text-[11px] text-stone-500">
                            <span
                              className={`truncate ${isJlpt ? 'font-jp' : ''}`}
                            >
                              {stripFurigana(entry.readingSetTitle)}
                            </span>
                            <span className="shrink-0">
                              Sai gần nhất: {formatDateVi(entry.lastMissedAt)}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </Dialog>
    </>
  );
}
