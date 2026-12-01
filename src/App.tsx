import { useCallback, useState } from 'react';
import { BookMarked, BookOpenText, FileJson, Sparkles } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { JLPT_N2_MOCK_SET, TOEIC_MOCK_SET } from './data/mockReadingData';
import type { ReadingSet } from './types/reading';
import { useWorkspaceState } from './hooks/useWorkspaceState';
import { ReadingColumn } from './components/ReadingColumn';
import { ImportExportDialog } from './components/ImportExportDialog';
import { MistakeBankDialog } from './components/MistakeBankDialog';
import { AiTutorDialog } from './components/AiTutorDialog';

const DEFAULT_READING_SETS: ReadingSet[] = [JLPT_N2_MOCK_SET, TOEIC_MOCK_SET];

export default function App() {
  const {
    readingSets,
    jlptSets,
    toeicSets,
    activeSets,
    activePane,
    furiganaMode,
    setFuriganaMode,
    panes,
    isTimerRunning,
    timerStore,
    mistakes,
    nowMs,
    dueMistakeCount,
    storageWarning,
    dismissStorageWarning,
    activatePane,
    pauseActiveTimer,
    togglePaneTimer,
    selectSet,
    selectPassage,
    addHighlight,
    removeHighlightsByIds,
    clearPassageHighlights,
    selectAnswer,
    submitPane,
    resetPane,
    importSets,
    reviewMistake,
    removeMistake,
    refreshNow,
    buildBackupPayload,
  } = useWorkspaceState(DEFAULT_READING_SETS);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isMistakeOpen, setIsMistakeOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

  const handleMobileTabChange = useCallback(
    (value: string) => {
      if (value === 'jlpt' || value === 'toeic') {
        activatePane(value);
      }
    },
    [activatePane],
  );

  const handleOpenImport = useCallback(() => {
    pauseActiveTimer();
    setIsImportOpen(true);
  }, [pauseActiveTimer]);

  const handleOpenMistakes = useCallback(() => {
    pauseActiveTimer();
    refreshNow();
    setIsMistakeOpen(true);
  }, [pauseActiveTimer, refreshNow]);

  const handleOpenAi = useCallback(() => {
    pauseActiveTimer();
    setIsAiOpen(true);
  }, [pauseActiveTimer]);

  const activeLabel = activePane === 'jlpt' ? 'JLPT Reading' : 'TOEIC Reading';

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#F7F5F0] text-stone-900">
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-stone-200 bg-white px-3 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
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
            JLPT N3/N2 · TOEIC 850–900+
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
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

          <Button
            size="sm"
            variant="secondary"
            label="Hỏi AI"
            icon={<Sparkles size={14} />}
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

      <main className="grid flex-1 min-h-0 grid-cols-1 overflow-hidden lg:grid-cols-2 lg:divide-x lg:divide-stone-200">
        <ReadingColumn
          paneKey="jlpt"
          readingSet={activeSets.jlpt}
          availableSets={jlptSets}
          session={panes.jlpt}
          isActive={activePane === 'jlpt'}
          isTimerRunning={isTimerRunning}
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
          onSubmit={submitPane}
          onReset={resetPane}
        />

        <ReadingColumn
          paneKey="toeic"
          readingSet={activeSets.toeic}
          availableSets={toeicSets}
          session={panes.toeic}
          isActive={activePane === 'toeic'}
          isTimerRunning={isTimerRunning}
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
          onSubmit={submitPane}
          onReset={resetPane}
        />
      </main>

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
        isOpen={isAiOpen}
        onOpenChange={setIsAiOpen}
        activePane={activePane}
        activeSets={activeSets}
        panes={panes}
      />
    </div>
  );
}
