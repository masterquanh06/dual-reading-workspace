import { memo, useCallback } from 'react';
import type {
  FuriganaMode,
  PaneKey,
  PaneSessionState,
  ReadingSet,
} from '../types/reading';
import type { TimerStore } from '../hooks/useWorkspaceState';
import { ColumnHeader } from './ColumnHeader';
import { PassagePane } from './PassagePane';
import { QuestionPane } from './QuestionPane';

interface ReadingColumnProps {
  paneKey: PaneKey;
  readingSet: ReadingSet;
  availableSets: ReadingSet[];
  session: PaneSessionState;
  isActive: boolean;
  isTimerRunning: boolean;
  timerStore: TimerStore;
  furiganaMode: FuriganaMode;
  onFuriganaModeChange?: (mode: FuriganaMode) => void;
  onActivate: (pane: PaneKey) => void;
  onToggleTimer: (pane: PaneKey) => void;
  onSelectSet: (pane: PaneKey, setId: string) => void;
  onSelectPassage: (pane: PaneKey, passageId: string) => void;
  onAddHighlight: (
    pane: PaneKey,
    passageId: string,
    start: number,
    end: number,
  ) => void;
  onRemoveHighlights: (pane: PaneKey, ids: string[]) => void;
  onClearHighlights: (pane: PaneKey, passageId: string) => void;
  onSelectAnswer: (pane: PaneKey, questionId: string, optionIndex: number) => void;
  onSubmit: (pane: PaneKey) => void;
  onReset: (pane: PaneKey) => void;
}

export const ReadingColumn = memo(function ReadingColumn({
  paneKey,
  readingSet,
  availableSets,
  session,
  isActive,
  isTimerRunning,
  timerStore,
  furiganaMode,
  onFuriganaModeChange,
  onActivate,
  onToggleTimer,
  onSelectSet,
  onSelectPassage,
  onAddHighlight,
  onRemoveHighlights,
  onClearHighlights,
  onSelectAnswer,
  onSubmit,
  onReset,
}: ReadingColumnProps) {
  const handleActivate = useCallback(() => {
    onActivate(paneKey);
  }, [onActivate, paneKey]);

  const handleSelectSet = useCallback(
    (setId: string) => onSelectSet(paneKey, setId),
    [onSelectSet, paneKey],
  );

  const handleSelectPassage = useCallback(
    (passageId: string) => onSelectPassage(paneKey, passageId),
    [onSelectPassage, paneKey],
  );

  const handleAddHighlight = useCallback(
    (passageId: string, start: number, end: number) =>
      onAddHighlight(paneKey, passageId, start, end),
    [onAddHighlight, paneKey],
  );

  const handleRemoveHighlights = useCallback(
    (ids: string[]) => onRemoveHighlights(paneKey, ids),
    [onRemoveHighlights, paneKey],
  );

  const handleClearHighlights = useCallback(
    (passageId: string) => onClearHighlights(paneKey, passageId),
    [onClearHighlights, paneKey],
  );

  const handleSelectAnswer = useCallback(
    (questionId: string, optionIndex: number) =>
      onSelectAnswer(paneKey, questionId, optionIndex),
    [onSelectAnswer, paneKey],
  );

  const handleSubmit = useCallback(() => onSubmit(paneKey), [onSubmit, paneKey]);
  const handleReset = useCallback(() => onReset(paneKey), [onReset, paneKey]);

  const topAccentClass =
    paneKey === 'jlpt'
      ? isActive
        ? 'bg-indigo-700'
        : 'bg-transparent'
      : isActive
        ? 'bg-teal-700'
        : 'bg-transparent';

  return (
    <div
      data-testid={`column-${paneKey}`}
      data-active={isActive ? 'true' : 'false'}
      onPointerDown={handleActivate}
      onFocusCapture={handleActivate}
      className={`${
        isActive ? 'flex' : 'hidden lg:flex'
      } h-full min-h-0 flex-col overflow-hidden transition-opacity duration-200 ${
        isActive ? 'opacity-100' : 'lg:opacity-65 lg:hover:opacity-90'
      }`}
    >
      <div className={`h-0.5 w-full shrink-0 transition-colors ${topAccentClass}`} />

      <ColumnHeader
        paneKey={paneKey}
        exam={readingSet.exam}
        selectedSetId={readingSet.id}
        availableSets={availableSets}
        title={readingSet.title}
        targetTimeSec={readingSet.targetTimeSec}
        isActive={isActive}
        isRunning={isActive && isTimerRunning}
        isSubmitted={session.submitted}
        timerStore={timerStore}
        furiganaMode={paneKey === 'jlpt' ? furiganaMode : undefined}
        onSelectSet={handleSelectSet}
        onFuriganaModeChange={paneKey === 'jlpt' ? onFuriganaModeChange : undefined}
        onToggleTimer={onToggleTimer}
      />

      <PassagePane
        paneId={paneKey}
        exam={readingSet.exam}
        passages={readingSet.passages}
        activePassageId={session.activePassageId}
        highlights={session.highlights}
        furiganaMode={furiganaMode}
        onSelectPassage={handleSelectPassage}
        onAddHighlight={handleAddHighlight}
        onRemoveHighlights={handleRemoveHighlights}
        onClearHighlights={handleClearHighlights}
      />

      <QuestionPane
        paneId={paneKey}
        exam={readingSet.exam}
        questions={readingSet.questions}
        answers={session.answers}
        submitted={session.submitted}
        submittedElapsedSec={session.elapsedSec}
        furiganaMode={furiganaMode}
        onSelectAnswer={handleSelectAnswer}
        onSubmit={handleSubmit}
        onReset={handleReset}
      />
    </div>
  );
});
