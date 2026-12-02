import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eraser, Highlighter, Square, Volume2 } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import type {
  ExamType,
  FuriganaMode,
  HighlightRange,
  PassageBlock,
} from '../types/reading';
import { getBaseTextSelectionRange } from '../utils/selection';
import {
  cancelSpeech,
  formatSpeechRate,
  getActiveSpeechOwner,
  getNextSpeechRate,
  isSpeechSupported,
  speakPassage,
  useActiveSpeechOwner,
  type SpeechRate,
} from '../utils/speech';
import { FuriganaText } from './FuriganaText';

interface PassageAudioControlsProps {
  paneId: string;
  readingSetId: string;
  passageId: string;
  rawText: string;
  exam: ExamType;
  testIdSuffix?: string;
}

/** Isolated TTS subscriber so speech state never interferes with elapsedSec or PassagePane renders */
const PassageAudioControls = memo(function PassageAudioControls({
  paneId,
  readingSetId,
  passageId,
  rawText,
  exam,
  testIdSuffix,
}: PassageAudioControlsProps) {
  const ownerId = `${paneId}:${readingSetId}:${passageId}`;
  const activeOwnerId = useActiveSpeechOwner();
  const isPlaying = activeOwnerId === ownerId;
  const supported = isSpeechSupported();
  const [rate, setRate] = useState<SpeechRate>(1);
  const isJlpt = exam !== 'TOEIC';
  const idSuffix = testIdSuffix ? `${paneId}-${testIdSuffix}` : paneId;

  // Auto-stop if user switches passage tab, switches reading set (even sharing "p1"), or unmounts
  useEffect(() => {
    return () => {
      if (getActiveSpeechOwner() === ownerId) {
        cancelSpeech();
      }
    };
  }, [ownerId]);

  const handleTogglePlay = useCallback(() => {
    if (!supported) return;
    if (isPlaying) {
      cancelSpeech();
      return;
    }
    speakPassage({ ownerId, rawText, exam, rate });
  }, [supported, isPlaying, ownerId, rawText, exam, rate]);

  const handleCycleRate = useCallback(() => {
    const nextRate = getNextSpeechRate(rate);
    setRate(nextRate);
    if (supported && isPlaying) {
      speakPassage({ ownerId, rawText, exam, rate: nextRate });
    }
  }, [rate, supported, isPlaying, ownerId, rawText, exam]);

  const activePillClass = isPlaying
    ? isJlpt
      ? 'border-indigo-300 bg-indigo-50/80 text-indigo-800'
      : 'border-teal-300 bg-teal-50/80 text-teal-800'
    : 'border-stone-200 bg-white text-stone-700';

  return (
    <div
      className={`inline-flex shrink-0 items-center rounded-md border transition-colors ${activePillClass}`}
    >
      <button
        type="button"
        onClick={handleTogglePlay}
        disabled={!supported}
        aria-label={isPlaying ? 'Dừng đọc bài' : 'Nghe bài đọc'}
        aria-pressed={isPlaying}
        title={
          supported
            ? isPlaying
              ? 'Dừng đọc'
              : 'Nghe bài đọc (Text-to-Speech)'
            : 'Trình duyệt không hỗ trợ đọc văn bản'
        }
        data-testid={`tts-toggle-${idSuffix}`}
        data-playing={isPlaying ? 'true' : 'false'}
        className="inline-flex h-7 items-center justify-center gap-1 rounded-l-md px-2 text-xs font-medium transition-colors hover:bg-stone-100/80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
      >
        {isPlaying ? (
          <Square size={12} fill="currentColor" aria-hidden="true" />
        ) : (
          <Volume2 size={14} aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{isPlaying ? 'Dừng' : 'Nghe'}</span>
      </button>

      <span className="h-3.5 w-px bg-stone-200" aria-hidden="true" />

      <button
        type="button"
        onClick={handleCycleRate}
        disabled={!supported}
        aria-label={`Tốc độ đọc ${formatSpeechRate(rate)}, bấm để đổi`}
        title="Đổi tốc độ đọc (0.85x / 1.0x / 1.15x)"
        data-testid={`tts-rate-${idSuffix}`}
        className="font-mono-timer inline-flex h-7 min-w-[42px] items-center justify-center rounded-r-md px-1.5 text-[11px] font-medium text-stone-600 transition-colors hover:bg-stone-100/80 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
      >
        {formatSpeechRate(rate)}
      </button>
    </div>
  );
});

interface PassageBlockCardProps {
  paneId: string;
  readingSetId: string;
  exam: ExamType;
  passage: PassageBlock;
  highlights: HighlightRange[];
  furiganaMode: FuriganaMode;
  showBlockHeader: boolean;
  onAddHighlight: (passageId: string, start: number, end: number) => void;
  onRemoveHighlights: (ids: string[]) => void;
  onClearHighlights: (passageId: string) => void;
}

/** Owns an isolated DOM ref per PassageBlock so highlight base-text offsets never drift across passages */
const PassageBlockCard = memo(function PassageBlockCard({
  paneId,
  readingSetId,
  exam,
  passage,
  highlights,
  furiganaMode,
  showBlockHeader,
  onAddHighlight,
  onRemoveHighlights,
  onClearHighlights,
}: PassageBlockCardProps) {
  const blockContentRef = useRef<HTMLDivElement>(null);
  const isJlpt = exam !== 'TOEIC';
  const isScheduleBlock =
    !isJlpt && passage.label.toLowerCase().includes('schedule');

  const blockHighlights = useMemo(
    () => highlights.filter((h) => h.passageId === passage.id),
    [highlights, passage.id],
  );

  const handlePointerSelectionEnd = useCallback(
    (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
      if (!blockContentRef.current) return;
      // Ignore double/triple-click and Alt+Click so mark removal never spawns a new highlight
      if ('detail' in e && e.detail >= 2) return;
      if ('altKey' in e && e.altKey) return;

      const selected = getBaseTextSelectionRange(blockContentRef.current);
      if (!selected) return;

      onAddHighlight(passage.id, selected.start, selected.end);
      window.getSelection()?.removeAllRanges();
    },
    [passage.id, onAddHighlight],
  );

  const handleClearBlock = useCallback(() => {
    onClearHighlights(passage.id);
  }, [passage.id, onClearHighlights]);

  return (
    <article
      data-testid={
        showBlockHeader ? `passage-block-${paneId}-${passage.id}` : undefined
      }
      className="mx-auto max-w-[68ch] rounded-lg border border-stone-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
    >
      {showBlockHeader && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 bg-stone-50/75 px-4 py-2 rounded-t-lg">
          <span className="inline-flex items-center rounded bg-stone-200/70 px-2 py-0.5 text-xs font-semibold text-stone-800 font-jp">
            {passage.label}
          </span>
          <div className="flex items-center gap-1.5">
            <PassageAudioControls
              paneId={paneId}
              readingSetId={readingSetId}
              passageId={passage.id}
              rawText={passage.content}
              exam={exam}
              testIdSuffix={passage.id}
            />
            <Button
              size="sm"
              variant="ghost"
              label="Xóa"
              icon={<Eraser size={13} />}
              isDisabled={blockHighlights.length === 0}
              onClick={handleClearBlock}
              data-testid={`clear-highlights-${paneId}-${passage.id}`}
            />
          </div>
        </div>
      )}

      <div
        ref={blockContentRef}
        onMouseUp={handlePointerSelectionEnd}
        onTouchEnd={handlePointerSelectionEnd}
        data-testid={
          showBlockHeader
            ? `passage-content-${paneId}-${passage.id}`
            : `passage-content-${paneId}`
        }
        className={`px-5 py-5 ${
          isJlpt
            ? 'font-jp jp-reading-prose whitespace-pre-wrap text-[16.5px] text-stone-900 select-text'
            : isScheduleBlock
              ? 'font-mono-timer whitespace-pre-wrap text-[13.5px] leading-[1.75] text-stone-900 select-text'
              : 'whitespace-pre-wrap text-[15px] leading-[1.78] text-stone-900 select-text'
        }`}
      >
        <FuriganaText
          text={passage.content}
          mode={isJlpt ? furiganaMode : 'hide'}
          highlights={blockHighlights}
          onRemoveHighlights={onRemoveHighlights}
        />
      </div>
    </article>
  );
});

interface PassagePaneProps {
  paneId: string;
  readingSetId: string;
  exam: ExamType;
  passages: PassageBlock[];
  activePassageId: string;
  highlights: HighlightRange[];
  furiganaMode: FuriganaMode;
  onSelectPassage: (passageId: string) => void;
  onAddHighlight: (passageId: string, start: number, end: number) => void;
  onRemoveHighlights: (ids: string[]) => void;
  onClearHighlights: (passageId: string) => void;
}

type PassageViewMode = 'tab' | 'combined';

export const PassagePane = memo(function PassagePane({
  paneId,
  readingSetId,
  exam,
  passages,
  activePassageId,
  highlights,
  furiganaMode,
  onSelectPassage,
  onAddHighlight,
  onRemoveHighlights,
  onClearHighlights,
}: PassagePaneProps) {
  const [viewMode, setViewMode] = useState<PassageViewMode>('tab');
  const hasMultiplePassages = passages.length > 1;
  const isCombined = hasMultiplePassages && viewMode === 'combined';

  const activePassage = useMemo(
    () => passages.find((p) => p.id === activePassageId) ?? passages[0],
    [passages, activePassageId],
  );

  const activePassageHighlightCount = useMemo(
    () =>
      activePassage
        ? highlights.filter((h) => h.passageId === activePassage.id).length
        : 0,
    [highlights, activePassage],
  );

  const handleViewModeChange = useCallback((value: string) => {
    if (value === 'tab' || value === 'combined') {
      setViewMode(value);
    }
  }, []);

  const handleClearActive = useCallback(() => {
    if (!activePassage) return;
    onClearHighlights(activePassage.id);
  }, [activePassage, onClearHighlights]);

  if (!activePassage) return null;

  return (
    <section
      aria-label={`Nội dung bài đọc ${paneId.toUpperCase()}`}
      className="flex basis-[55%] min-h-0 flex-col border-b border-stone-200 bg-[#FCFAF6]"
    >
      <div className="flex min-h-[42px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 bg-white/90 px-4 py-1">
        <div className="flex flex-wrap items-center gap-2">
          {hasMultiplePassages ? (
            <>
              {!isCombined ? (
                <TabList
                  size="sm"
                  value={activePassage.id}
                  onChange={onSelectPassage}
                >
                  {passages.map((passage) => (
                    <Tab
                      key={passage.id}
                      value={passage.id}
                      label={passage.label}
                    />
                  ))}
                </TabList>
              ) : (
                <span className="inline-flex items-center rounded bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">
                  {passages.length} đoạn văn
                </span>
              )}

              <div data-testid={`passage-view-mode-${paneId}`}>
                <SegmentedControl
                  size="sm"
                  label="Chế độ xem đoạn văn"
                  value={viewMode}
                  onChange={handleViewModeChange}
                >
                  <SegmentedControlItem value="tab" label="Tab" />
                  <SegmentedControlItem value="combined" label="Xem gộp" />
                </SegmentedControl>
              </div>
            </>
          ) : (
            <span className="inline-flex items-center rounded bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700 font-jp">
              {activePassage.label}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {isCombined ? (
            <span className="hidden items-center gap-1 text-xs text-stone-500 xl:inline-flex">
              <Highlighter size={13} aria-hidden="true" />
              {highlights.length > 0
                ? `${highlights.length} dẫn chứng (nháy đúp để gỡ)`
                : 'Bôi đen từng đoạn để highlight'}
            </span>
          ) : (
            <>
              <span className="hidden items-center gap-1 text-xs text-stone-500 xl:inline-flex">
                <Highlighter size={13} aria-hidden="true" />
                {activePassageHighlightCount > 0
                  ? `${activePassageHighlightCount} dẫn chứng (nháy đúp để gỡ)`
                  : 'Bôi đen để highlight'}
              </span>
              <PassageAudioControls
                paneId={paneId}
                readingSetId={readingSetId}
                passageId={activePassage.id}
                rawText={activePassage.content}
                exam={exam}
              />
              <Button
                size="sm"
                variant="ghost"
                label="Xóa highlight"
                icon={<Eraser size={14} />}
                isDisabled={activePassageHighlightCount === 0}
                onClick={handleClearActive}
              />
            </>
          )}
        </div>
      </div>

      <div
        className="reading-scroll flex-1 min-h-0 overflow-y-auto px-4 py-4 sm:px-5"
        data-testid={`scroll-passage-${paneId}`}
      >
        {isCombined ? (
          <div className="space-y-4">
            {passages.map((passage) => (
              <PassageBlockCard
                key={passage.id}
                paneId={paneId}
                readingSetId={readingSetId}
                exam={exam}
                passage={passage}
                highlights={highlights}
                furiganaMode={furiganaMode}
                showBlockHeader
                onAddHighlight={onAddHighlight}
                onRemoveHighlights={onRemoveHighlights}
                onClearHighlights={onClearHighlights}
              />
            ))}
          </div>
        ) : (
          <PassageBlockCard
            paneId={paneId}
            readingSetId={readingSetId}
            exam={exam}
            passage={activePassage}
            highlights={highlights}
            furiganaMode={furiganaMode}
            showBlockHeader={false}
            onAddHighlight={onAddHighlight}
            onRemoveHighlights={onRemoveHighlights}
            onClearHighlights={onClearHighlights}
          />
        )}
      </div>
    </section>
  );
});
