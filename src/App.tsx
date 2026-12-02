import { useCallback, useEffect, useRef, useState } from 'react';
import { BookMarked, BookOpenText, FileJson, Sparkles, Timer } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { JLPT_N2_MOCK_SET, TOEIC_MOCK_SET } from './data/mockReadingData';
import type { ReadingSet } from './types/reading';
import { useWorkspaceState } from './hooks/useWorkspaceState';
import { WORKSPACE_ROUTES, useWorkspaceRoute } from './utils/router';
import { cancelSpeech } from './utils/speech';
import { ReadingColumn } from './components/ReadingColumn';
import { ImportExportDialog } from './components/ImportExportDialog';
import { MistakeBankDialog } from './components/MistakeBankDialog';
import { AiTutorDialog } from './components/AiTutorDialog';
import { StudyNotesWidget } from './components/StudyNotesWidget';

const DEFAULT_READING_SETS: ReadingSet[] = [JLPT_N2_MOCK_SET, TOEIC_MOCK_SET];

export default function App() {
  const flushTimerRef = useRef<(() => void) | null>(null);

  const handleBeforeNavigate = useCallback(() => {
    cancelSpeech();
    flushTimerRef.current?.();
  }, []);

  const { route, routeMeta, navigate } = useWorkspaceRoute(handleBeforeNavigate);

  const {
    readingSets,
    routeJlptSets,
    routeToeicSets,
    activeSets,
    activePane,
    furiganaMode,
    setFuriganaMode,
    examMode,
    setExamMode,
    panes,
    isTimerRunning,
    timerStore,
    mistakes,
    autoNotes,
    nowMs,
    dueMistakeCount,
    storageWarning,
    dismissStorageWarning,
    activatePane,
    pauseActiveTimer,
    flushActiveElapsed,
    togglePaneTimer,
    selectSet,
    selectPassage,
    addHighlight,
    removeHighlightsByIds,
    clearPassageHighlights,
    selectAnswer,
    toggleEliminateOption,
    toggleUncertainQuestion,
    submitPane,
    resetPane,
    importSets,
    reviewMistake,
    removeMistake,
    deleteAutoNote,
    clearAutoNotes,
    refreshNow,
    buildBackupPayload,
  } = useWorkspaceState(DEFAULT_READING_SETS, route);

  flushTimerRef.current = flushActiveElapsed;

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isMistakeOpen, setIsMistakeOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);

  // Stop any playing speech if App unmounts
  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, []);

  const handleMobileTabChange = useCallback(
    (value: string) => {
      if (value === 'jlpt' || value === 'toeic') {
        cancelSpeech();
        activatePane(value);
      }
    },
    [activatePane],
  );

  const handleOpenImport = useCallback(() => {
    cancelSpeech();
    pauseActiveTimer();
    setIsImportOpen(true);
  }, [pauseActiveTimer]);

  const handleOpenMistakes = useCallback(() => {
    cancelSpeech();
    pauseActiveTimer();
    refreshNow();
    setIsMistakeOpen(true);
  }, [pauseActiveTimer, refreshNow]);

  const isExamLocked = examMode && !panes[activePane].submitted;

  const handleToggleExamMode = useCallback(() => {
    const next = !examMode;
    if (next) {
      setIsAiOpen(false);
      setIsNotesOpen(false);
    }
    setExamMode(next);
  }, [examMode, setExamMode]);

  const handleOpenAi = useCallback(() => {
    if (isExamLocked) return;
    cancelSpeech();
    pauseActiveTimer();
    setIsAiOpen(true);
  }, [isExamLocked, pauseActiveTimer]);

  const handleOpenNotes = useCallback(() => {
    if (isExamLocked) return;
    cancelSpeech();
    pauseActiveTimer();
    setIsNotesOpen(true);
  }, [isExamLocked, pauseActiveTimer]);

  const handleRouteLinkClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
      // Allow Cmd/Ctrl/Shift/middle-click to open in a new tab natively
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      navigate(path);
    },
    [navigate],
  );

  const activeLabel =
    routeMeta.mode === 'single'
      ? routeMeta.label
      : activePane === 'jlpt'
        ? 'JLPT Reading'
        : 'TOEIC Reading';

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#F7F5F0] text-stone-900">
      <header className="flex h-12 shrink-0 items-center justify-between gap-1.5 border-b border-stone-200 bg-white px-2.5 sm:gap-2 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden sm:gap-2">
          <BookOpenText
            size={18}
            className="shrink-0 text-stone-800"
            aria-hidden="true"
          />
          <h1 className="truncate text-sm font-semibold tracking-tight text-stone-900">
            <span className="sm:hidden">Reading</span>
            <span className="hidden sm:inline">Dual-Language Reading Workspace</span>
          </h1>
          <span className="hidden text-xs text-stone-400 xl:inline">
            JLPT N3/N2/N1 · TOEIC 850–900+
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="hidden items-center gap-1.5 text-xs text-stone-600 lg:flex">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                isTimerRunning ? 'bg-emerald-600' : 'bg-stone-300'
              }`}
            />
            <span>
              {isTimerRunning
                ? `Đang chạy giờ: ${activeLabel}`
                : `Tạm dừng · ${activeLabel}`}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={examMode}
            onClick={handleToggleExamMode}
            data-testid="exam-mode-toggle"
            title={
              examMode
                ? 'Đang bật Chế độ Phòng thi: khóa Furigana, Hỏi AI, Auto-Note và tự nộp khi hết giờ'
                : 'Bật Chế độ Phòng thi cứng (đếm ngược + tự nộp khi hết giờ)'
            }
            className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 sm:gap-1.5 sm:px-2.5 ${
              examMode
                ? 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100/80'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            <Timer size={14} aria-hidden="true" />
            <span className="sm:hidden">Thi</span>
            <span className="hidden sm:inline">Phòng thi</span>
          </button>

          <Button
            size="sm"
            variant="secondary"
            label="Hỏi AI"
            icon={<Sparkles size={14} />}
            isDisabled={isExamLocked}
            onClick={handleOpenAi}
            data-testid="open-ai-tutor-btn"
          >
            <span className="sm:hidden">AI</span>
            <span className="hidden sm:inline">Hỏi AI</span>
          </Button>

          <Button
            size="sm"
            variant="secondary"
            label="Quản lý đề"
            icon={<FileJson size={14} />}
            onClick={handleOpenImport}
            data-testid="open-import-btn"
          >
            <span className="sm:hidden">Đề</span>
            <span className="hidden sm:inline">Quản lý đề</span>
          </Button>

          <Button
            size="sm"
            variant="secondary"
            label="Sổ lỗi sai"
            icon={<BookMarked size={14} />}
            endContent={
              dueMistakeCount > 0 ? (
                <Badge
                  variant="warning"
                  label={String(dueMistakeCount)}
                  data-testid="mistake-due-badge"
                />
              ) : undefined
            }
            onClick={handleOpenMistakes}
            data-testid="open-mistake-bank-btn"
          >
            <span className="sm:hidden">Lỗi</span>
            <span className="hidden sm:inline">Sổ lỗi sai</span>
          </Button>
        </div>
      </header>

      <nav
        aria-label="Điều hướng dạng bài luyện tập"
        data-testid="slug-nav"
        className="w-full shrink-0 overflow-hidden border-b border-stone-200 bg-stone-50/90"
      >
        <div className="flex w-full items-center gap-1 overflow-x-auto px-3 py-1.5 sm:px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {WORKSPACE_ROUTES.map((item, idx) => {
            const isCurrent = route === item.id;
            const prevGroup = idx > 0 ? WORKSPACE_ROUTES[idx - 1].group : item.group;
            const showDivider = idx > 0 && prevGroup !== item.group;

            const activeCls =
              item.group === 'jlpt'
                ? 'bg-indigo-700 text-white shadow-xs'
                : item.group === 'toeic'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-stone-900 text-white shadow-xs';

            return (
              <div key={item.id} className="flex shrink-0 items-center gap-1">
                {showDivider && (
                  <span
                    aria-hidden="true"
                    className="mx-1 h-4 w-px shrink-0 bg-stone-200"
                  />
                )}
                <a
                  href={item.path}
                  aria-current={isCurrent ? 'page' : undefined}
                  data-testid={`nav-route-${item.id}`}
                  onClick={(e) => handleRouteLinkClick(e, item.path)}
                  className={`inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
                    isCurrent
                      ? activeCls
                      : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
                  }`}
                >
                  {item.label}
                </a>
              </div>
            );
          })}
        </div>
      </nav>

      {storageWarning && (
        <div className="shrink-0 border-b border-amber-200">
          <Banner
            container="section"
            status="warning"
            title="Cảnh báo lưu trữ localStorage"
            description={storageWarning}
            isDismissable
            dismissLabel="Đóng cảnh báo"
            onDismiss={dismissStorageWarning}
          />
        </div>
      )}

      {routeMeta.mode === 'dual' && (
        <nav
          aria-label="Chuyển đổi cột luyện đọc"
          className="shrink-0 border-b border-stone-200 bg-white px-3 py-1 lg:hidden"
        >
          <TabList
            layout="fill"
            size="md"
            value={activePane}
            onChange={handleMobileTabChange}
          >
            <Tab value="jlpt" label="JLPT Reading" />
            <Tab value="toeic" label="TOEIC Reading" />
          </TabList>
        </nav>
      )}

      {routeMeta.mode === 'dual' ? (
        <main className="grid flex-1 min-h-0 grid-cols-1 overflow-hidden lg:grid-cols-2 lg:divide-x lg:divide-stone-200">
          <ReadingColumn
            paneKey="jlpt"
            readingSet={activeSets.jlpt}
            availableSets={routeJlptSets}
            session={panes.jlpt}
            isActive={activePane === 'jlpt'}
            isTimerRunning={isTimerRunning}
            examMode={examMode}
            timerStore={timerStore}
            furiganaMode={furiganaMode}
            onFuriganaModeChange={setFuriganaMode}
            onActivate={activatePane}
            onToggleTimer={togglePaneTimer}
            onSelectSet={selectSet}
            onSelectPassage={selectPassage}
            onAddHighlight={addHighlight}
            onRemoveHighlights={removeHighlightsByIds}
            onClearHighlights={clearPassageHighlights}
            onSelectAnswer={selectAnswer}
            onToggleEliminateOption={toggleEliminateOption}
            onToggleUncertainQuestion={toggleUncertainQuestion}
            onSubmit={submitPane}
            onReset={resetPane}
          />

          <ReadingColumn
            paneKey="toeic"
            readingSet={activeSets.toeic}
            availableSets={routeToeicSets}
            session={panes.toeic}
            isActive={activePane === 'toeic'}
            isTimerRunning={isTimerRunning}
            examMode={examMode}
            timerStore={timerStore}
            furiganaMode={furiganaMode}
            onActivate={activatePane}
            onToggleTimer={togglePaneTimer}
            onSelectSet={selectSet}
            onSelectPassage={selectPassage}
            onAddHighlight={addHighlight}
            onRemoveHighlights={removeHighlightsByIds}
            onClearHighlights={clearPassageHighlights}
            onSelectAnswer={selectAnswer}
            onToggleEliminateOption={toggleEliminateOption}
            onToggleUncertainQuestion={toggleUncertainQuestion}
            onSubmit={submitPane}
            onReset={resetPane}
          />
        </main>
      ) : (
        <main className="flex flex-1 min-h-0 justify-center overflow-hidden bg-[#F7F5F0]">
          <div className="flex h-full w-full max-w-4xl min-h-0 flex-col overflow-hidden bg-[#F7F5F0] lg:border-x lg:border-stone-200">
            {routeMeta.pane === 'jlpt' ? (
              <ReadingColumn
                paneKey="jlpt"
                readingSet={activeSets.jlpt}
                availableSets={routeJlptSets}
                session={panes.jlpt}
                isActive
                isTimerRunning={isTimerRunning}
                examMode={examMode}
                timerStore={timerStore}
                furiganaMode={furiganaMode}
                onFuriganaModeChange={setFuriganaMode}
                onActivate={activatePane}
                onToggleTimer={togglePaneTimer}
                onSelectSet={selectSet}
                onSelectPassage={selectPassage}
                onAddHighlight={addHighlight}
                onRemoveHighlights={removeHighlightsByIds}
                onClearHighlights={clearPassageHighlights}
                onSelectAnswer={selectAnswer}
                onToggleEliminateOption={toggleEliminateOption}
                onToggleUncertainQuestion={toggleUncertainQuestion}
                onSubmit={submitPane}
                onReset={resetPane}
              />
            ) : (
              <ReadingColumn
                paneKey="toeic"
                readingSet={activeSets.toeic}
                availableSets={routeToeicSets}
                session={panes.toeic}
                isActive
                isTimerRunning={isTimerRunning}
                examMode={examMode}
                timerStore={timerStore}
                furiganaMode={furiganaMode}
                onActivate={activatePane}
                onToggleTimer={togglePaneTimer}
                onSelectSet={selectSet}
                onSelectPassage={selectPassage}
                onAddHighlight={addHighlight}
                onRemoveHighlights={removeHighlightsByIds}
                onClearHighlights={clearPassageHighlights}
                onSelectAnswer={selectAnswer}
                onToggleEliminateOption={toggleEliminateOption}
                onToggleUncertainQuestion={toggleUncertainQuestion}
                onSubmit={submitPane}
                onReset={resetPane}
              />
            )}
          </div>
        </main>
      )}

      <ImportExportDialog
        isOpen={isImportOpen}
        onOpenChange={setIsImportOpen}
        readingSets={readingSets}
        onImport={importSets}
        buildBackupPayload={buildBackupPayload}
      />

      <MistakeBankDialog
        isOpen={isMistakeOpen}
        onOpenChange={setIsMistakeOpen}
        mistakes={mistakes}
        readingSets={readingSets}
        furiganaMode={furiganaMode}
        nowMs={nowMs}
        onReviewMistake={reviewMistake}
        onRemoveMistake={removeMistake}
      />

      <AiTutorDialog
        isOpen={isAiOpen && !isExamLocked}
        onOpenChange={setIsAiOpen}
        activePane={activePane}
        activeSets={activeSets}
        panes={panes}
      />

      <StudyNotesWidget
        isOpen={isNotesOpen}
        isDisabled={isExamLocked}
        onOpen={handleOpenNotes}
        onOpenChange={setIsNotesOpen}
        routeMeta={routeMeta}
        activeSets={activeSets}
        panes={panes}
        furiganaMode={furiganaMode}
        autoNotes={autoNotes}
        onDeleteNote={deleteAutoNote}
        onClearNotes={clearAutoNotes}
      />
    </div>
  );
}
