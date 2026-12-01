import { memo, useCallback, useMemo, useRef } from 'react';
import { Eraser, Highlighter } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import type {
  ExamType,
  FuriganaMode,
  HighlightRange,
  PassageBlock,
} from '../types/reading';
import { getBaseTextSelectionRange } from '../utils/selection';
import { FuriganaText } from './FuriganaText';

interface PassagePaneProps {
  paneId: string;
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

export const PassagePane = memo(function PassagePane({
  paneId,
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
  const contentRef = useRef<HTMLDivElement>(null);
  const isJlpt = exam !== 'TOEIC';

  const activePassage = useMemo(
    () => passages.find((p) => p.id === activePassageId) ?? passages[0],
    [passages, activePassageId],
  );

  const passageHighlights = useMemo(
    () =>
      activePassage
        ? highlights.filter((h) => h.passageId === activePassage.id)
        : [],
    [highlights, activePassage],
  );

  const handlePointerSelectionEnd = useCallback(
    (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
      if (!activePassage || !contentRef.current) return;
      // Ignore double/triple-click and Alt+Click so mark removal never spawns a new highlight
      if ('detail' in e && e.detail >= 2) return;
      if ('altKey' in e && e.altKey) return;

      const selected = getBaseTextSelectionRange(contentRef.current);
      if (!selected) return;

      onAddHighlight(activePassage.id, selected.start, selected.end);
      window.getSelection()?.removeAllRanges();
    },
    [activePassage, onAddHighlight],
  );

  const handleClear = useCallback(() => {
    if (!activePassage) return;
    onClearHighlights(activePassage.id);
  }, [activePassage, onClearHighlights]);

  if (!activePassage) return null;

  const isScheduleBlock =
    !isJlpt && activePassage.label.toLowerCase().includes('schedule');

  return (
    <section
      aria-label={`Nội dung bài đọc ${paneId.toUpperCase()}`}
      className="flex basis-[55%] min-h-0 flex-col border-b border-stone-200 bg-[#FCFAF6]"
    >
      <div className="flex min-h-[42px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 bg-white/90 px-4 py-1">
        <div className="flex items-center gap-2">
          {passages.length > 1 ? (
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
            <span className="inline-flex items-center rounded bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700 font-jp">
              {activePassage.label}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 text-xs text-stone-500 sm:inline-flex">
            <Highlighter size={13} aria-hidden="true" />
            {passageHighlights.length > 0
              ? `${passageHighlights.length} dẫn chứng (nháy đúp để gỡ)`
              : 'Bôi đen để highlight'}
          </span>
          <Button
            size="sm"
            variant="ghost"
            label="Xóa highlight"
            icon={<Eraser size={14} />}
            isDisabled={passageHighlights.length === 0}
            onClick={handleClear}
          />
        </div>
      </div>

      <div
        className="reading-scroll flex-1 min-h-0 overflow-y-auto px-4 py-4 sm:px-5"
        data-testid={`scroll-passage-${paneId}`}
      >
        <article className="mx-auto max-w-[68ch] rounded-lg border border-stone-200/80 bg-white px-5 py-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div
            ref={contentRef}
            onMouseUp={handlePointerSelectionEnd}
            onTouchEnd={handlePointerSelectionEnd}
            data-testid={`passage-content-${paneId}`}
            className={
              isJlpt
                ? 'font-jp jp-reading-prose whitespace-pre-wrap text-[16.5px] text-stone-900 select-text'
                : isScheduleBlock
                  ? 'font-mono-timer whitespace-pre-wrap text-[13.5px] leading-[1.75] text-stone-900 select-text'
                  : 'whitespace-pre-wrap text-[15px] leading-[1.78] text-stone-900 select-text'
            }
          >
            <FuriganaText
              text={activePassage.content}
              mode={isJlpt ? furiganaMode : 'hide'}
              highlights={passageHighlights}
              onRemoveHighlights={onRemoveHighlights}
            />
          </div>
        </article>
      </div>
    </section>
  );
});
