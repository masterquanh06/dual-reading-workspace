import { memo, useCallback } from 'react';
import { Pause, Play } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { IconButton } from '@astryxdesign/core/IconButton';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import type { ExamType, FuriganaMode, PaneKey, ReadingSet } from '../types/reading';
import { stripFurigana } from '../utils/furigana';
import { formatSeconds } from '../utils/readingHelpers';
import { type TimerStore, useElapsedSeconds } from '../hooks/useWorkspaceState';

interface ColumnTimerProps {
  paneKey: PaneKey;
  timerStore: TimerStore;
  targetTimeSec: number;
  examMode: boolean;
  isActive: boolean;
  isRunning: boolean;
  isSubmitted: boolean;
  onToggleTimer: (pane: PaneKey) => void;
}

/** Isolated subscriber so 1-second timer ticks never re-render PassagePane or QuestionPane */
const ColumnTimer = memo(function ColumnTimer({
  paneKey,
  timerStore,
  targetTimeSec,
  examMode,
  isActive,
  isRunning,
  isSubmitted,
  onToggleTimer,
}: ColumnTimerProps) {
  const elapsedSec = useElapsedSeconds(timerStore, paneKey);
  const isCountdown = examMode && !isSubmitted;
  const remainingSec = Math.max(0, targetTimeSec - elapsedSec);
  const isLowTime = isCountdown && remainingSec <= 60;
  const isOverTarget = !isCountdown && elapsedSec > targetTimeSec;

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    // Prevent parent column onPointerDown from flipping pause state before click fires
    e.stopPropagation();
  }, []);

  const handleClick = useCallback(() => {
    onToggleTimer(paneKey);
  }, [onToggleTimer, paneKey]);

  const containerTone = isLowTime
    ? 'border-rose-300 bg-rose-50 text-rose-800'
    : isCountdown && isRunning
      ? 'border-amber-300 bg-amber-50/70 text-stone-900'
      : isRunning
        ? 'border-stone-300 bg-stone-50 text-stone-900'
        : 'border-stone-200 bg-white text-stone-500';

  const dotTone = isSubmitted
    ? 'bg-stone-400'
    : isLowTime
      ? 'bg-rose-600'
      : isRunning
        ? 'bg-emerald-600'
        : isActive
          ? 'bg-amber-500'
          : 'bg-stone-300';

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs ${containerTone}`}
      data-testid={`timer-${paneKey}`}
      data-running={isRunning ? 'true' : 'false'}
      data-mode={isCountdown ? 'countdown' : 'elapsed'}
      data-warning={isLowTime ? 'true' : 'false'}
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full shrink-0 ${dotTone}`}
      />
      {isCountdown ? (
        <>
          <span
            className={`font-mono-timer ${
              isLowTime ? 'font-semibold text-rose-700' : 'font-medium'
            }`}
            aria-label={`Đếm ngược còn lại ${formatSeconds(remainingSec)} trên tổng ${formatSeconds(targetTimeSec)}`}
          >
            {formatSeconds(remainingSec)}
          </span>
          <span
            className={`text-[11px] ${
              isLowTime ? 'text-rose-600' : 'text-stone-400'
            }`}
          >
            còn lại
          </span>
        </>
      ) : (
        <>
          <span
            className={`font-mono-timer font-medium ${isOverTarget ? 'text-amber-700' : ''}`}
            aria-label={`Thời gian đã làm ${formatSeconds(elapsedSec)} trên mục tiêu ${formatSeconds(targetTimeSec)}`}
          >
            {formatSeconds(elapsedSec)}
          </span>
          <span className="font-mono-timer text-stone-400">
            / {formatSeconds(targetTimeSec)}
          </span>
        </>
      )}
      {!isSubmitted && (
        <span onPointerDown={handlePointerDown} className="inline-flex">
          <IconButton
            size="sm"
            variant="ghost"
            label={isRunning ? 'Tạm dừng đồng hồ' : 'Tiếp tục đồng hồ'}
            icon={isRunning ? <Pause size={13} /> : <Play size={13} />}
            onClick={handleClick}
          />
        </span>
      )}
    </div>
  );
});

interface ColumnHeaderProps {
  paneKey: PaneKey;
  exam: ExamType;
  selectedSetId: string;
  availableSets: ReadingSet[];
  title: string;
  targetTimeSec: number;
  examMode: boolean;
  isFuriganaLocked?: boolean;
  isActive: boolean;
  isRunning: boolean;
  isSubmitted: boolean;
  timerStore: TimerStore;
  furiganaMode?: FuriganaMode;
  onSelectSet: (setId: string) => void;
  onFuriganaModeChange?: (mode: FuriganaMode) => void;
  onToggleTimer: (pane: PaneKey) => void;
}

const EXAM_BADGE_META: Record<ExamType, { label: string; variant: 'purple' | 'teal' }> = {
  JLPT_N3: { label: 'JLPT N3', variant: 'purple' },
  JLPT_N2: { label: 'JLPT N2', variant: 'purple' },
  JLPT_N1: { label: 'JLPT N1', variant: 'purple' },
  TOEIC: { label: 'TOEIC 850–900+', variant: 'teal' },
};

export const ColumnHeader = memo(function ColumnHeader({
  paneKey,
  exam,
  selectedSetId,
  availableSets,
  title,
  targetTimeSec,
  examMode,
  isFuriganaLocked = false,
  isActive,
  isRunning,
  isSubmitted,
  timerStore,
  furiganaMode,
  onSelectSet,
  onFuriganaModeChange,
  onToggleTimer,
}: ColumnHeaderProps) {
  const badge = EXAM_BADGE_META[exam];
  const isJlpt = exam !== 'TOEIC';
  const cleanTitle = stripFurigana(title);

  const handleModeChange = useCallback(
    (value: string) => {
      if (isFuriganaLocked) return;
      if (
        onFuriganaModeChange &&
        (value === 'show' || value === 'peek' || value === 'hide')
      ) {
        onFuriganaModeChange(value);
      }
    },
    [isFuriganaLocked, onFuriganaModeChange],
  );

  const handleSetChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onSelectSet(e.target.value);
    },
    [onSelectSet],
  );

  const activeSet = availableSets.find((s) => s.id === selectedSetId);
  const metaSummary = activeSet
    ? activeSet.passages.length > 0
      ? `${activeSet.passages.length} đoạn · ${activeSet.questions.length} câu`
      : `${activeSet.questions.length} câu`
    : '';

  return (
    <header className="shrink-0 space-y-2 border-b border-stone-200 bg-white px-3.5 py-2 sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <span className="shrink-0">
          <Badge variant={badge.variant} label={badge.label} />
        </span>
        <select
          aria-label={`Chọn bộ đề ${isJlpt ? 'JLPT' : 'TOEIC'}`}
          data-testid={`set-switcher-${paneKey}`}
          value={selectedSetId}
          onChange={handleSetChange}
          title={cleanTitle}
          className={`min-w-0 flex-1 truncate rounded-md border border-stone-200 bg-stone-50/70 px-2.5 py-1 text-sm font-semibold text-stone-900 transition-colors hover:border-stone-300 hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 cursor-pointer ${
            isJlpt ? 'font-jp' : ''
          }`}
        >
          {availableSets.map((set) => {
            const label = stripFurigana(set.title);
            const prefix =
              isJlpt && availableSets.length > 1
                ? `[${set.exam.replace('JLPT_', '')}] `
                : '';
            return (
              <option key={set.id} value={set.id}>
                {prefix}
                {label}
              </option>
            );
          })}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {isJlpt && furiganaMode && onFuriganaModeChange ? (
          <div
            className="inline-flex items-center gap-1.5"
            data-testid={`furigana-control-${paneKey}`}
            data-locked={isFuriganaLocked ? 'true' : 'false'}
          >
            <span className="text-xs font-medium text-stone-500">Furigana</span>
            <SegmentedControl
              size="sm"
              label="Chế độ Furigana"
              value={isFuriganaLocked ? 'hide' : furiganaMode}
              isDisabled={isFuriganaLocked}
              disabledMessage={
                isFuriganaLocked
                  ? 'Furigana bị khóa Ẩn trong Chế độ Phòng thi'
                  : undefined
              }
              onChange={handleModeChange}
            >
              <SegmentedControlItem value="show" label="Hiện" />
              <SegmentedControlItem value="peek" label="Hover" />
              <SegmentedControlItem value="hide" label="Ẩn" />
            </SegmentedControl>
          </div>
        ) : (
          <span className="text-xs font-medium text-stone-500">{metaSummary}</span>
        )}

        <ColumnTimer
          paneKey={paneKey}
          timerStore={timerStore}
          targetTimeSec={targetTimeSec}
          examMode={examMode}
          isActive={isActive}
          isRunning={isRunning}
          isSubmitted={isSubmitted}
          onToggleTimer={onToggleTimer}
        />
      </div>
    </header>
  );
});
