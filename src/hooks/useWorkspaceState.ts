import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type {
  ConflictStrategy,
  FuriganaMode,
  HighlightRange,
  MistakeBankEntry,
  PaneKey,
  PaneSessionState,
  ReadingSet,
  WorkspaceBackupPayload,
  WorkspacePersistedStateV2,
} from '../types/reading';
import {
  loadFromStorage,
  saveStorageEntriesAtomic,
  saveToStorageWithResult,
} from '../utils/storage';
import {
  mergeMistakeEntries,
  mergeReadingSets,
  type MergeMistakesResult,
  type MergeSetsResult,
} from '../utils/importValidator';
import { applyReviewResult, captureMistakes, getDueMistakes } from '../utils/srs';

export const SESSION_STORAGE_KEY = 'dual-reading-workspace:session:v2';
export const SETS_STORAGE_KEY = 'dual-reading-workspace:sets:v1';
export const MISTAKES_STORAGE_KEY = 'dual-reading-workspace:mistakes:v1';

export interface TimerStore {
  subscribe: (listener: () => void) => () => void;
  getElapsed: (pane: PaneKey) => number;
}

export type ImportCommitResult =
  | {
      ok: true;
      setsResult: MergeSetsResult;
      mistakesResult?: MergeMistakesResult;
    }
  | {
      ok: false;
      errorMessage: string;
    };

export function isSetForPane(set: ReadingSet, pane: PaneKey): boolean {
  return pane === 'toeic'
    ? set.exam === 'TOEIC'
    : set.exam === 'JLPT_N3' || set.exam === 'JLPT_N2';
}

function createDefaultPaneState(set: ReadingSet): PaneSessionState {
  return {
    answers: {},
    submitted: false,
    elapsedSec: 0,
    highlights: [],
    activePassageId: set.passages[0]?.id ?? '',
  };
}

function resolveSelectedSetIds(
  sets: ReadingSet[],
  preferred?: Partial<Record<PaneKey, string>>,
): Record<PaneKey, string> {
  const jlptSets = sets.filter((s) => isSetForPane(s, 'jlpt'));
  const toeicSets = sets.filter((s) => isSetForPane(s, 'toeic'));

  const jlptId =
    preferred?.jlpt && jlptSets.some((s) => s.id === preferred.jlpt)
      ? preferred.jlpt
      : (jlptSets[0]?.id ?? sets[0]?.id ?? '');

  const toeicId =
    preferred?.toeic && toeicSets.some((s) => s.id === preferred.toeic)
      ? preferred.toeic
      : (toeicSets[0]?.id ?? sets[0]?.id ?? '');

  return { jlpt: jlptId, toeic: toeicId };
}

function sanitizePaneState(
  raw: PaneSessionState | undefined,
  set: ReadingSet,
): PaneSessionState {
  const fallback = createDefaultPaneState(set);
  if (!raw || typeof raw !== 'object') return fallback;

  const validPassageIds = new Set(set.passages.map((p) => p.id));
  const activePassageId = validPassageIds.has(raw.activePassageId)
    ? raw.activePassageId
    : fallback.activePassageId;

  const highlights: HighlightRange[] = Array.isArray(raw.highlights)
    ? raw.highlights.filter(
        (h): h is HighlightRange =>
          Boolean(h) &&
          typeof h.id === 'string' &&
          typeof h.passageId === 'string' &&
          validPassageIds.has(h.passageId) &&
          typeof h.start === 'number' &&
          typeof h.end === 'number' &&
          h.end > h.start,
      )
    : [];

  const answers: Record<string, number> = {};
  if (raw.answers && typeof raw.answers === 'object') {
    for (const [qId, idx] of Object.entries(raw.answers)) {
      if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0) {
        answers[qId] = idx;
      }
    }
  }

  return {
    answers,
    submitted: Boolean(raw.submitted),
    elapsedSec:
      typeof raw.elapsedSec === 'number' &&
      Number.isFinite(raw.elapsedSec) &&
      raw.elapsedSec >= 0
        ? Math.floor(raw.elapsedSec)
        : 0,
    highlights,
    activePassageId,
  };
}

function isValidSetsArray(raw: unknown): raw is ReadingSet[] {
  return (
    Array.isArray(raw) &&
    raw.length > 0 &&
    raw.every(
      (item) =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as ReadingSet).id === 'string' &&
        Array.isArray((item as ReadingSet).passages) &&
        Array.isArray((item as ReadingSet).questions),
    )
  );
}

function isValidMistakesArray(raw: unknown): raw is MistakeBankEntry[] {
  return (
    Array.isArray(raw) &&
    raw.every(
      (item) =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as MistakeBankEntry).id === 'string' &&
        typeof (item as MistakeBankEntry).nextReviewAt === 'number',
    )
  );
}

function isValidSessionV2(raw: unknown): raw is WorkspacePersistedStateV2 {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 2) return false;
  if (obj.activePane !== 'jlpt' && obj.activePane !== 'toeic') return false;
  if (
    obj.furiganaMode !== 'show' &&
    obj.furiganaMode !== 'peek' &&
    obj.furiganaMode !== 'hide'
  ) {
    return false;
  }
  return Boolean(
    obj.selectedSetIds &&
      typeof obj.selectedSetIds === 'object' &&
      obj.sessionsBySetId &&
      typeof obj.sessionsBySetId === 'object',
  );
}

function buildSessionsMap(
  sets: ReadingSet[],
  rawMap: Record<string, PaneSessionState>,
): Record<string, PaneSessionState> {
  const result: Record<string, PaneSessionState> = {};
  for (const set of sets) {
    if (rawMap[set.id]) {
      result[set.id] = sanitizePaneState(rawMap[set.id], set);
    }
  }
  return result;
}

export function useWorkspaceState(defaultSets: ReadingSet[]) {
  const initRef = useRef<{
    readingSets: ReadingSet[];
    mistakes: MistakeBankEntry[];
    session: WorkspacePersistedStateV2;
  } | null>(null);

  if (initRef.current === null) {
    const loadedSets = loadFromStorage(
      SETS_STORAGE_KEY,
      defaultSets,
      isValidSetsArray,
    );
    const hasJlpt = loadedSets.some((s) => isSetForPane(s, 'jlpt'));
    const hasToeic = loadedSets.some((s) => isSetForPane(s, 'toeic'));
    const readingSets =
      hasJlpt && hasToeic
        ? loadedSets
        : mergeReadingSets(loadedSets, defaultSets, 'skip').merged;

    const loadedMistakes = loadFromStorage<MistakeBankEntry[]>(
      MISTAKES_STORAGE_KEY,
      [],
      isValidMistakesArray,
    );

    const defaultSelected = resolveSelectedSetIds(readingSets);
    const fallbackSession: WorkspacePersistedStateV2 = {
      version: 2,
      activePane: 'jlpt',
      furiganaMode: 'peek',
      selectedSetIds: defaultSelected,
      sessionsBySetId: {},
    };

    const loadedSession = loadFromStorage(
      SESSION_STORAGE_KEY,
      fallbackSession,
      isValidSessionV2,
    );

    initRef.current = {
      readingSets,
      mistakes: loadedMistakes,
      session: {
        version: 2,
        activePane: loadedSession.activePane,
        furiganaMode: loadedSession.furiganaMode,
        selectedSetIds: resolveSelectedSetIds(
          readingSets,
          loadedSession.selectedSetIds,
        ),
        sessionsBySetId: buildSessionsMap(
          readingSets,
          loadedSession.sessionsBySetId,
        ),
      },
    };
  }

  const [readingSets, setReadingSets] = useState<ReadingSet[]>(
    initRef.current.readingSets,
  );
  const [mistakes, setMistakes] = useState<MistakeBankEntry[]>(
    initRef.current.mistakes,
  );
  const [activePane, setActivePane] = useState<PaneKey>(
    initRef.current.session.activePane,
  );
  const [furiganaMode, setFuriganaMode] = useState<FuriganaMode>(
    initRef.current.session.furiganaMode,
  );
  const [selectedSetIds, setSelectedSetIds] = useState<Record<PaneKey, string>>(
    initRef.current.session.selectedSetIds,
  );
  const [sessionsBySetId, setSessionsBySetId] = useState<
    Record<string, PaneSessionState>
  >(initRef.current.session.sessionsBySetId);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const setsById = useMemo(() => {
    const map = new Map<string, ReadingSet>();
    for (const s of readingSets) map.set(s.id, s);
    return map;
  }, [readingSets]);

  const jlptSets = useMemo(
    () => readingSets.filter((s) => isSetForPane(s, 'jlpt')),
    [readingSets],
  );
  const toeicSets = useMemo(
    () => readingSets.filter((s) => isSetForPane(s, 'toeic')),
    [readingSets],
  );

  const activeSets: Record<PaneKey, ReadingSet> = useMemo(
    () => ({
      jlpt: setsById.get(selectedSetIds.jlpt) ?? jlptSets[0] ?? readingSets[0],
      toeic: setsById.get(selectedSetIds.toeic) ?? toeicSets[0] ?? readingSets[0],
    }),
    [setsById, selectedSetIds, jlptSets, toeicSets, readingSets],
  );

  const panes: Record<PaneKey, PaneSessionState> = useMemo(
    () => ({
      jlpt:
        sessionsBySetId[activeSets.jlpt.id] ??
        createDefaultPaneState(activeSets.jlpt),
      toeic:
        sessionsBySetId[activeSets.toeic.id] ??
        createDefaultPaneState(activeSets.toeic),
    }),
    [sessionsBySetId, activeSets],
  );

  // Elapsed seconds stay outside React state so 1s ticks never re-render PassagePane/QuestionPane
  const elapsedBySetRef = useRef<Record<string, number>>(
    Object.fromEntries(
      Object.entries(initRef.current.session.sessionsBySetId).map(([id, s]) => [
        id,
        s.elapsedSec,
      ]),
    ),
  );
  const timerListenersRef = useRef<Set<() => void>>(new Set());

  const notifyTimerListeners = useCallback(() => {
    for (const listener of timerListenersRef.current) {
      listener();
    }
  }, []);

  const latestRef = useRef({
    activePane,
    furiganaMode,
    selectedSetIds,
    sessionsBySetId,
    activeSets,
    panes,
    readingSets,
    mistakes,
  });
  latestRef.current = {
    activePane,
    furiganaMode,
    selectedSetIds,
    sessionsBySetId,
    activeSets,
    panes,
    readingSets,
    mistakes,
  };

  const timerStoreRef = useRef<TimerStore | null>(null);
  if (timerStoreRef.current === null) {
    timerStoreRef.current = {
      subscribe: (listener: () => void) => {
        timerListenersRef.current.add(listener);
        return () => {
          timerListenersRef.current.delete(listener);
        };
      },
      getElapsed: (pane: PaneKey) => {
        const setId = latestRef.current.selectedSetIds[pane];
        return elapsedBySetRef.current[setId] ?? 0;
      },
    };
  }

  const buildPersistedSession = useCallback(
    (override?: Partial<WorkspacePersistedStateV2>): WorkspacePersistedStateV2 => {
      const current = latestRef.current;
      const baseSessions = override?.sessionsBySetId ?? current.sessionsBySetId;
      const mergedSessions: Record<string, PaneSessionState> = {};

      for (const [id, session] of Object.entries(baseSessions)) {
        mergedSessions[id] = {
          ...session,
          elapsedSec: elapsedBySetRef.current[id] ?? session.elapsedSec,
        };
      }

      // Ensure currently active set IDs persist elapsed seconds even before first answer/highlight
      for (const paneKey of ['jlpt', 'toeic'] as const) {
        const setId = (override?.selectedSetIds ?? current.selectedSetIds)[paneKey];
        const elapsed = elapsedBySetRef.current[setId] ?? 0;
        if (!mergedSessions[setId] && elapsed > 0) {
          const set = current.readingSets.find((s) => s.id === setId);
          if (set) {
            mergedSessions[setId] = {
              ...createDefaultPaneState(set),
              elapsedSec: elapsed,
            };
          }
        }
      }

      return {
        version: 2,
        activePane: override?.activePane ?? current.activePane,
        furiganaMode: override?.furiganaMode ?? current.furiganaMode,
        selectedSetIds: override?.selectedSetIds ?? current.selectedSetIds,
        sessionsBySetId: mergedSessions,
      };
    },
    [],
  );

  const persistSession = useCallback(
    (override?: Partial<WorkspacePersistedStateV2>) => {
      const res = saveToStorageWithResult(
        SESSION_STORAGE_KEY,
        buildPersistedSession(override),
      );
      if (!res.ok) {
        setStorageWarning(res.errorMessage);
      }
    },
    [buildPersistedSession],
  );

  useEffect(() => {
    persistSession();
  }, [activePane, furiganaMode, selectedSetIds, sessionsBySetId, persistSession]);

  const activePaneSubmitted = panes[activePane].submitted;
  const isTimerRunning = !isPaused && !activePaneSubmitted;

  // 1-second interval updates ONLY ref + subscribed ColumnTimer displays (zero localStorage churn)
  useEffect(() => {
    if (!isTimerRunning) return;

    const id = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      const setId = latestRef.current.selectedSetIds[activePane];
      elapsedBySetRef.current[setId] = (elapsedBySetRef.current[setId] ?? 0) + 1;
      notifyTimerListeners();
    }, 1000);

    return () => {
      window.clearInterval(id);
    };
  }, [activePane, isTimerRunning, notifyTimerListeners]);

  // Auto-pause + flush on hidden; refresh nowMs on visible so due badge never goes stale
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        setIsPaused(true);
        persistSession();
      } else if (document.visibilityState === 'visible') {
        setNowMs(Date.now());
      }
    };

    const handleBeforeUnload = () => {
      persistSession();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [persistSession]);

  const updateCurrentSetSession = useCallback(
    (
      pane: PaneKey,
      updater: (current: PaneSessionState, set: ReadingSet) => PaneSessionState,
    ) => {
      const set = latestRef.current.activeSets[pane];
      setSessionsBySetId((prev) => {
        const current = prev[set.id] ?? createDefaultPaneState(set);
        const next = updater(current, set);
        if (next === current) return prev;
        return { ...prev, [set.id]: next };
      });
    },
    [],
  );

  const activatePane = useCallback(
    (pane: PaneKey) => {
      setActivePane((prev) => {
        if (prev !== pane) {
          persistSession({ activePane: pane });
        }
        return pane;
      });
      setIsPaused(false);
    },
    [persistSession],
  );

  const pauseActiveTimer = useCallback(() => {
    setIsPaused(true);
    persistSession();
  }, [persistSession]);

  const togglePaneTimer = useCallback(
    (pane: PaneKey) => {
      if (latestRef.current.panes[pane].submitted) return;
      if (latestRef.current.activePane !== pane) {
        setActivePane(pane);
        setIsPaused(false);
        persistSession({ activePane: pane });
        return;
      }
      setIsPaused((prev) => {
        const nextPaused = !prev;
        if (nextPaused) persistSession();
        return nextPaused;
      });
    },
    [persistSession],
  );

  const selectSet = useCallback(
    (pane: PaneKey, setId: string) => {
      const target = latestRef.current.readingSets.find(
        (s) => s.id === setId && isSetForPane(s, pane),
      );
      if (!target) return;

      const prevSetId = latestRef.current.selectedSetIds[pane];
      if (prevSetId === setId) return;

      const nextSelected = { ...latestRef.current.selectedSetIds, [pane]: setId };
      latestRef.current.selectedSetIds = nextSelected;
      persistSession({ selectedSetIds: nextSelected });
      setSelectedSetIds(nextSelected);
      setActivePane(pane);
      setIsPaused(false);
      notifyTimerListeners();
    },
    [persistSession, notifyTimerListeners],
  );

  const selectPassage = useCallback(
    (pane: PaneKey, passageId: string) => {
      updateCurrentSetSession(pane, (curr) =>
        curr.activePassageId === passageId
          ? curr
          : { ...curr, activePassageId: passageId },
      );
    },
    [updateCurrentSetSession],
  );

  const addHighlight = useCallback(
    (pane: PaneKey, passageId: string, start: number, end: number) => {
      if (end <= start) return;
      const newRange: HighlightRange = {
        id: `${passageId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        passageId,
        start,
        end,
      };
      updateCurrentSetSession(pane, (curr) => ({
        ...curr,
        highlights: [...curr.highlights, newRange],
      }));
    },
    [updateCurrentSetSession],
  );

  const removeHighlightsByIds = useCallback(
    (pane: PaneKey, ids: string[]) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      updateCurrentSetSession(pane, (curr) => ({
        ...curr,
        highlights: curr.highlights.filter((h) => !idSet.has(h.id)),
      }));
    },
    [updateCurrentSetSession],
  );

  const clearPassageHighlights = useCallback(
    (pane: PaneKey, passageId: string) => {
      updateCurrentSetSession(pane, (curr) => ({
        ...curr,
        highlights: curr.highlights.filter((h) => h.passageId !== passageId),
      }));
    },
    [updateCurrentSetSession],
  );

  const selectAnswer = useCallback(
    (pane: PaneKey, questionId: string, optionIndex: number) => {
      updateCurrentSetSession(pane, (curr) => {
        if (curr.submitted) return curr;
        return {
          ...curr,
          answers: { ...curr.answers, [questionId]: optionIndex },
        };
      });
    },
    [updateCurrentSetSession],
  );

  const submitPane = useCallback(
    (pane: PaneKey) => {
      const currentSet = latestRef.current.activeSets[pane];
      const currentSession = latestRef.current.panes[pane];
      const finalElapsed = elapsedBySetRef.current[currentSet.id] ?? 0;
      const now = Date.now();

      const nextMistakes = captureMistakes(
        currentSet,
        currentSession.answers,
        latestRef.current.mistakes,
        now,
      );

      if (nextMistakes !== latestRef.current.mistakes) {
        const res = saveToStorageWithResult(MISTAKES_STORAGE_KEY, nextMistakes);
        if (!res.ok) {
          setStorageWarning(res.errorMessage);
        }
        setMistakes(nextMistakes);
      }

      setNowMs(now);
      updateCurrentSetSession(pane, (curr) => ({
        ...curr,
        submitted: true,
        elapsedSec: finalElapsed,
      }));
    },
    [updateCurrentSetSession],
  );

  const resetPane = useCallback(
    (pane: PaneKey) => {
      const setId = latestRef.current.activeSets[pane].id;
      elapsedBySetRef.current[setId] = 0;
      notifyTimerListeners();
      updateCurrentSetSession(pane, (curr) => ({
        ...curr,
        answers: {},
        submitted: false,
        elapsedSec: 0,
      }));
      setActivePane(pane);
      setIsPaused(false);
    },
    [notifyTimerListeners, updateCurrentSetSession],
  );

  const importSets = useCallback(
    (
      incomingSets: ReadingSet[],
      strategy: ConflictStrategy,
      incomingMistakes?: MistakeBankEntry[],
    ): ImportCommitResult => {
      const current = latestRef.current;
      const setsResult = mergeReadingSets(current.readingSets, incomingSets, strategy);
      const validSetIds = new Set(setsResult.merged.map((s) => s.id));

      let mistakesResult: MergeMistakesResult | undefined;
      let nextMistakes = current.mistakes;
      if (incomingMistakes !== undefined) {
        mistakesResult = mergeMistakeEntries(
          current.mistakes,
          incomingMistakes,
          validSetIds,
          strategy,
        );
        nextMistakes = mistakesResult.merged;
      }

      // Drop stale sessions for overwritten sets so passage/answer schemas stay consistent
      const nextSessions: Record<string, PaneSessionState> = {
        ...current.sessionsBySetId,
      };
      for (const overwrittenId of setsResult.overwrittenIds) {
        delete nextSessions[overwrittenId];
      }

      const nextSelectedSetIds = resolveSelectedSetIds(
        setsResult.merged,
        current.selectedSetIds,
      );

      const nextSessionPayload = buildPersistedSession({
        selectedSetIds: nextSelectedSetIds,
        sessionsBySetId: nextSessions,
      });
      for (const overwrittenId of setsResult.overwrittenIds) {
        delete nextSessionPayload.sessionsBySetId[overwrittenId];
      }

      // Atomic write with rollback BEFORE committing React state
      const entriesToSave: Array<{ key: string; value: unknown }> = [
        { key: SETS_STORAGE_KEY, value: setsResult.merged },
      ];
      if (incomingMistakes !== undefined) {
        entriesToSave.push({ key: MISTAKES_STORAGE_KEY, value: nextMistakes });
      }
      entriesToSave.push({ key: SESSION_STORAGE_KEY, value: nextSessionPayload });

      const writeRes = saveStorageEntriesAtomic(entriesToSave);
      if (!writeRes.ok) {
        setStorageWarning(writeRes.errorMessage);
        return { ok: false, errorMessage: writeRes.errorMessage };
      }

      for (const overwrittenId of setsResult.overwrittenIds) {
        elapsedBySetRef.current[overwrittenId] = 0;
      }
      latestRef.current.selectedSetIds = nextSelectedSetIds;

      setReadingSets(setsResult.merged);
      if (incomingMistakes !== undefined) {
        setMistakes(nextMistakes);
      }
      setSessionsBySetId(nextSessions);
      setSelectedSetIds(nextSelectedSetIds);
      setStorageWarning(null);
      setNowMs(Date.now());
      notifyTimerListeners();

      return { ok: true, setsResult, mistakesResult };
    },
    [buildPersistedSession, notifyTimerListeners],
  );

  const reviewMistake = useCallback((entryId: string, isCorrect: boolean) => {
    const now = Date.now();
    const nextMistakes = latestRef.current.mistakes.map((entry) =>
      entry.id === entryId ? applyReviewResult(entry, isCorrect, now) : entry,
    );
    const res = saveToStorageWithResult(MISTAKES_STORAGE_KEY, nextMistakes);
    if (!res.ok) {
      setStorageWarning(res.errorMessage);
      return;
    }
    setMistakes(nextMistakes);
    setNowMs(now);
  }, []);

  const removeMistake = useCallback((entryId: string) => {
    const nextMistakes = latestRef.current.mistakes.filter(
      (entry) => entry.id !== entryId,
    );
    const res = saveToStorageWithResult(MISTAKES_STORAGE_KEY, nextMistakes);
    if (!res.ok) {
      setStorageWarning(res.errorMessage);
      return;
    }
    setMistakes(nextMistakes);
  }, []);

  const refreshNow = useCallback(() => {
    setNowMs(Date.now());
  }, []);

  const buildBackupPayload = useCallback(
    (): WorkspaceBackupPayload => ({
      version: 1,
      exportedAt: Date.now(),
      sets: latestRef.current.readingSets,
      mistakes: latestRef.current.mistakes,
    }),
    [],
  );

  const dueMistakeCount = useMemo(
    () => getDueMistakes(mistakes, nowMs).length,
    [mistakes, nowMs],
  );

  const dismissStorageWarning = useCallback(() => {
    setStorageWarning(null);
  }, []);

  return {
    readingSets,
    jlptSets,
    toeicSets,
    activeSets,
    activePane,
    furiganaMode,
    setFuriganaMode,
    panes,
    isPaused,
    isTimerRunning,
    timerStore: timerStoreRef.current,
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
  };
}

export function useElapsedSeconds(timerStore: TimerStore, pane: PaneKey): number {
  return useSyncExternalStore(
    timerStore.subscribe,
    () => timerStore.getElapsed(pane),
    () => timerStore.getElapsed(pane),
  );
}
