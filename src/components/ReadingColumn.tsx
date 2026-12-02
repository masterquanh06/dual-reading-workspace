import { memo, useCallback } from 'react';
import type {
  FuriganaMode,
  PaneKey,
  PaneSessionState,
  ReadingSet,
} from '../types/reading';
import type { TimerStore } from '../hooks/useWorkspaceState';
import { inferReadingSection } from '../utils/importValidator';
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
  examMode: boolean;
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
  onToggleEliminateOption: (
    pane: PaneKey,
    questionId: string,
    optionIndex: number,
  ) => void;
  onToggleUncertainQuestion: (pane: PaneKey, questionId: string) => void;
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
  examMode,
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
  onToggleEliminateOption,
  onToggleUncertainQuestion,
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

  const handleToggleEliminateOption = useCallback(
    (questionId: string, optionIndex: number) =>
      onToggleEliminateOption(paneKey, questionId, optionIndex),
    [onToggleEliminateOption, paneKey],
  );

  const handleToggleUncertainQuestion = useCallback(
    (questionId: string) => onToggleUncertainQuestion(paneKey, questionId),
    [onToggleUncertainQuestion, paneKey],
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

  const hasPassages = readingSet.passages.length > 0;
  const section = inferReadingSection(readingSet);
  const isColumnExamLocked = examMode && !session.submitted;
  const effectiveFuriganaMode: FuriganaMode = isColumnExamLocked
    ? 'hide'
    : furiganaMode;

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
        examMode={examMode}
        isFuriganaLocked={isColumnExamLocked}
        isActive={isActive}
        isRunning={isActive && isTimerRunning}
        isSubmitted={session.submitted}
        timerStore={timerStore}
        furiganaMode={paneKey === 'jlpt' ? effectiveFuriganaMode : undefined}
        onSelectSet={handleSelectSet}
        onFuriganaModeChange={paneKey === 'jlpt' ? onFuriganaModeChange : undefined}
        onToggleTimer={onToggleTimer}
      />

      {hasPassages && (
        <PassagePane
          paneId={paneKey}
          readingSetId={readingSet.id}
          exam={readingSet.exam}
          passages={readingSet.passages}
          activePassageId={session.activePassageId}
          highlights={session.highlights}
          furiganaMode={effectiveFuriganaMode}
          onSelectPassage={handleSelectPassage}
          onAddHighlight={handleAddHighlight}
          onRemoveHighlights={handleRemoveHighlights}
          onClearHighlights={handleClearHighlights}
        />
      )}

      <QuestionPane
        paneId={paneKey}
        exam={readingSet.exam}
        section={section}
        questions={readingSet.questions}
        answers={session.answers}
        eliminatedOptions={session.eliminatedOptions}
        uncertainQuestionIds={session.uncertainQuestionIds}
        submitted={session.submitted}
        submittedElapsedSec={session.elapsedSec}
        furiganaMode={effectiveFuriganaMode}
        fullHeight={!hasPassages}
        onSelectAnswer={handleSelectAnswer}
        onToggleEliminateOption={handleToggleEliminateOption}
        onToggleUncertainQuestion={handleToggleUncertainQuestion}
        onSubmit={handleSubmit}
        onReset={handleReset}
      />
    </div>
  );
});
