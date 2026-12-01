import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import type { FuriganaMode, HighlightRange } from '../types/reading';
import { buildAnnotatedRuns } from '../utils/readingHelpers';

interface FuriganaTextProps {
  text: string;
  mode: FuriganaMode;
  highlights?: HighlightRange[];
  onRemoveHighlights?: (ids: string[]) => void;
  className?: string;
}

const EMPTY_HIGHLIGHTS: HighlightRange[] = [];

export const FuriganaText = memo(function FuriganaText({
  text,
  mode,
  highlights = EMPTY_HIGHLIGHTS,
  onRemoveHighlights,
  className,
}: FuriganaTextProps) {
  const [revealedIndices, setRevealedIndices] = useState<Set<number>>(() => new Set());

  // Reset pinned words when leaving peek mode or switching passage content
  useEffect(() => {
    setRevealedIndices(new Set());
  }, [mode, text]);

  const runs = useMemo(
    () => buildAnnotatedRuns(text, highlights),
    [text, highlights],
  );

  const toggleReveal = useCallback((index: number) => {
    setRevealedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }, []);

  const handleRubyClick = useCallback(
    (index: number, e: React.MouseEvent<HTMLElement>) => {
      if (mode !== 'peek') return;
      // Alt+Click is reserved for removing a surrounding highlight
      if (e.altKey) return;
      // Do not toggle peek if user just finished dragging a text selection
      const sel = window.getSelection();
      if (sel && sel.toString().trim().length > 0) return;
      toggleReveal(index);
    },
    [mode, toggleReveal],
  );

  const handleRubyKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLElement>) => {
      if (mode !== 'peek') return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleReveal(index);
      }
    },
    [mode, toggleReveal],
  );

  const handleRemoveMark = useCallback(
    (ids: string[]) => {
      if (!onRemoveHighlights || ids.length === 0) return;
      window.getSelection()?.removeAllRanges();
      onRemoveHighlights(ids);
    },
    [onRemoveHighlights],
  );

  return (
    <span className={className}>
      {runs.map((run, index) => {
        const isRevealed = mode === 'peek' && revealedIndices.has(index);

        const contentNode =
          run.reading !== undefined ? (
            <ruby
              className="furigana-ruby"
              data-furigana-word="true"
              data-mode={mode}
              data-revealed={isRevealed ? 'true' : 'false'}
              tabIndex={mode === 'peek' ? 0 : undefined}
              onClick={mode === 'peek' ? (e) => handleRubyClick(index, e) : undefined}
              onKeyDown={mode === 'peek' ? (e) => handleRubyKeyDown(index, e) : undefined}
            >
              {run.text}
              <rt
                className="furigana-rt"
                aria-hidden={
                  mode === 'hide' || (mode === 'peek' && !isRevealed)
                    ? 'true'
                    : 'false'
                }
              >
                {run.reading}
              </rt>
            </ruby>
          ) : (
            run.text
          );

        if (run.highlighted) {
          return (
            <mark
              key={index}
              className="evidence-mark"
              data-highlight-ids={run.highlightIds.join(',')}
              title={
                onRemoveHighlights
                  ? 'Nháy đúp (hoặc Alt+Click) để xóa đoạn highlight này'
                  : undefined
              }
              onDoubleClick={
                onRemoveHighlights
                  ? (e) => {
                      e.stopPropagation();
                      handleRemoveMark(run.highlightIds);
                    }
                  : undefined
              }
              onClick={
                onRemoveHighlights
                  ? (e) => {
                      if (e.altKey) {
                        e.stopPropagation();
                        handleRemoveMark(run.highlightIds);
                      }
                    }
                  : undefined
              }
            >
              {contentNode}
            </mark>
          );
        }

        return <span key={index}>{contentNode}</span>;
      })}
    </span>
  );
});
