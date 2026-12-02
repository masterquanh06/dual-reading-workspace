import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type {
  AutoNoteEntry,
  ConflictStrategy,
  FuriganaMode,
  HighlightRange,
  MistakeBankEntry,
  PaneKey,
  PaneSessionState,
  ReadingSet,
  StudySection,
  WorkspaceBackupPayload,
  WorkspacePersistedStateV2,
} from '../types/reading';
import {
  loadFromStorage,
  saveStorageEntriesAtomic,
  saveToStorageWithResult,
} from '../utils/storage';
import { DEFAULT_READING_SETS } from '../data/mockReadingData';
import {
  inferReadingSection,
  mergeMistakeEntries,
  mergeReadingSets,
  type MergeMistakesResult,
  type MergeSetsResult,
} from '../utils/importValidator';
import {
  captureAutoNotes,
  mergeAutoNotes,
  type MergeAutoNotesResult,
} from '../utils/autoNotes';
import {
  getRouteMeta,
  type WorkspaceRoute,
  type WorkspaceRouteMeta,
} from '../utils/router';
import { applyReviewResult, captureMistakes, getDueMistakes } from '../utils/srs';

export const SESSION_STORAGE_KEY = 'dual-reading-workspace:session:v2';
export const SETS_STORAGE_KEY = 'dual-reading-workspace:sets:v1';
export const MISTAKES_STORAGE_KEY = 'dual-reading-workspace:mistakes:v1';
export const NOTES_STORAGE_KEY = 'dual-reading-workspace:notes:v1';

export interface TimerStore {
  subscribe: (listener: () => void) => () => void;
  getElapsed: (pane: PaneKey) => number;
}

export type ImportCommitResult =
  | {
      ok: true;
      setsResult: MergeSetsResult;
      mistakesResult?: MergeMistakesResult;
      notesResult?: MergeAutoNotesResult;
    }
  | {
      ok: false;
      errorMessage: string;
    };

export function isSetForPane(set: ReadingSet, pane: PaneKey): boolean {
  return pane === 'toeic'
    ? set.exam === 'TOEIC'
    : set.exam.startsWith('JLPT_');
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

function filterSetsForRoutePane(
  sets: ReadingSet[],
  pane: PaneKey,
  section?: StudySection,
): ReadingSet[] {
  const paneSets = sets.filter((s) => isSetForPane(s, pane));
  if (!section) return paneSets;
  const matched = paneSets.filter((s) => inferReadingSection(s) === section);
  return matched.length > 0 ? matched : paneSets;
}

function resolveSelectedSetIds(
  sets: ReadingSet[],
  preferred?: Partial<Record<PaneKey, string>>,
  routeMeta?: WorkspaceRouteMeta,
): Record<PaneKey, string> {
  const jlptSets = filterSetsForRoutePane(sets, 'jlpt', routeMeta?.jlptSection);
  const toeicSets = filterSetsForRoutePane(sets, 'toeic', routeMeta?.toeicSection);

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

  const validQuestionIds = new Set(set.questions.map((q) => q.id));
  const eliminatedOptions: Record<string, number[]> = {};
  if (raw.eliminatedOptions && typeof raw.eliminatedOptions === 'object') {
    for (const [qId, list] of Object.entries(raw.eliminatedOptions)) {
      if (!validQuestionIds.has(qId) || !Array.isArray(list)) continue;
      const clean = Array.from(
        new Set(
          list.filter(
            (idx): idx is number =>
              typeof idx === 'number' && Number.isInteger(idx) && idx >= 0,
          ),
        ),
      );
      if (clean.length > 0) eliminatedOptions[qId] = clean;
    }
  }

  const uncertainQuestionIds = Array.isArray(raw.uncertainQuestionIds)
    ? Array.from(
        new Set(
          raw.uncertainQuestionIds.filter(
            (qId): qId is string =>
              typeof qId === 'string' && validQuestionIds.has(qId),
          ),
        ),
      )
    : [];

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
    ...(Object.keys(eliminatedOptions).length > 0 ? { eliminatedOptions } : {}),
    ...(uncertainQuestionIds.length > 0 ? { uncertainQuestionIds } : {}),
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

function isValidAutoNotesArray(raw: unknown): raw is AutoNoteEntry[] {
  return (
    Array.isArray(raw) &&
    raw.every((item) => {
      if (!item || typeof item !== 'object') return false;
      const entry = item as Partial<AutoNoteEntry>;
      return (
        typeof entry.id === 'string' &&
        typeof entry.readingSetId === 'string' &&
        typeof entry.readingSetTitle === 'string' &&
        typeof entry.questionId === 'string' &&
        typeof entry.term === 'string' &&
        typeof entry.meaning === 'string' &&
        (entry.exam === 'JLPT_N3' ||
          entry.exam === 'JLPT_N2' ||
          entry.exam === 'JLPT_N1' ||
          entry.exam === 'TOEIC') &&
        (entry.section === 'dokkai' ||
          entry.section === 'bunpou' ||
          entry.section === 'part5' ||
          entry.section === 'part6' ||
          entry.section === 'part7') &&
        (entry.category === 'grammar' ||
          entry.category === 'vocab' ||
          entry.category === 'trap') &&
        typeof entry.missCount === 'number' &&
        Number.isInteger(entry.missCount) &&
        entry.missCount >= 1 &&
        typeof entry.lastMissedAt === 'number' &&
        Number.isFinite(entry.lastMissedAt)
      );
    })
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

export function useWorkspaceState(
  defaultSets: ReadingSet[],
  route: WorkspaceRoute = 'dual',
) {
  const routeMeta = getRouteMeta(route);

  const initRef = useRef<{
    readingSets: ReadingSet[];
    mistakes: MistakeBankEntry[];
    autoNotes: AutoNoteEntry[];
    session: WorkspacePersistedStateV2;
  } | null>(null);

  if (initRef.current === null) {
    const builtInSets = mergeReadingSets(
      defaultSets,
      DEFAULT_READING_SETS,
      'skip',
    ).merged;
    const loadedSets = loadFromStorage(
      SETS_STORAGE_KEY,
      builtInSets,
      isValidSetsArray,
    );
    // Preserve any user-edited or imported sets while automatically exposing new built-in sets
    const readingSets = mergeReadingSets(loadedSets, builtInSets, 'skip').merged;

    const loadedMistakes = loadFromStorage<MistakeBankEntry[]>(
      MISTAKES_STORAGE_KEY,
      [],
      isValidMistakesArray,
    );

    const loadedAutoNotes = loadFromStorage<AutoNoteEntry[]>(
      NOTES_STORAGE_KEY,
      [],
      isValidAutoNotesArray,
    );

    const defaultSelected = resolveSelectedSetIds(readingSets, undefined, routeMeta);
    const fallbackSession: WorkspacePersistedStateV2 = {
      version: 2,
      activePane: routeMeta.mode === 'single' && routeMeta.pane ? routeMeta.pane : 'jlpt',
      furiganaMode: 'peek',
      selectedSetIds: defaultSelected,
      sessionsBySetId: {},
    };

    const loadedSession = loadFromStorage(
      SESSION_STORAGE_KEY,
      fallbackSession,
      isValidSessionV2,
    );

    const initialActivePane: PaneKey =
      routeMeta.mode === 'single' && routeMeta.pane
        ? routeMeta.pane
        : loadedSession.activePane;

    initRef.current = {
      readingSets,
      mistakes: loadedMistakes,
      autoNotes: loadedAutoNotes,
      session: {
        version: 2,
        activePane: initialActivePane,
        furiganaMode: loadedSession.furiganaMode,
        selectedSetIds: resolveSelectedSetIds(
          readingSets,
          loadedSession.selectedSetIds,
          routeMeta,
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
  const [autoNotes, setAutoNotes] = useState<AutoNoteEntry[]>(
    initRef.current.autoNotes,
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
  const [examMode, setExamModeState] = useState<boolean>(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const submitPaneRef = useRef<(pane: PaneKey) => void>(() => {});

  // Remembers the last chosen set per StudySection in memory for smooth slug switching
  const lastSetBySectionRef = useRef<Partial<Record<StudySection, string>>>({});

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

  const routeJlptSets = useMemo(
    () => filterSetsForRoutePane(readingSets, 'jlpt', routeMeta.jlptSection),
    [readingSets, routeMeta.jlptSection],
  );
  const routeToeicSets = useMemo(
    () => filterSetsForRoutePane(readingSets, 'toeic', routeMeta.toeicSection),
    [readingSets, routeMeta.toeicSection],
  );

  const activeSets: Record<PaneKey, ReadingSet> = useMemo(() => {
    const currentJlpt = setsById.get(selectedSetIds.jlpt);
    const rememberedJlpt = routeMeta.jlptSection
      ? setsById.get(lastSetBySectionRef.current[routeMeta.jlptSection] ?? '')
      : undefined;
    const jlptSet =
      currentJlpt && routeJlptSets.some((s) => s.id === currentJlpt.id)
        ? currentJlpt
        : rememberedJlpt && routeJlptSets.some((s) => s.id === rememberedJlpt.id)
          ? rememberedJlpt
          : (routeJlptSets[0] ?? jlptSets[0] ?? readingSets[0]);

    const currentToeic = setsById.get(selectedSetIds.toeic);
    const rememberedToeic = routeMeta.toeicSection
      ? setsById.get(lastSetBySectionRef.current[routeMeta.toeicSection] ?? '')
      : undefined;
    const toeicSet =
      currentToeic && routeToeicSets.some((s) => s.id === currentToeic.id)
        ? currentToeic
        : rememberedToeic && routeToeicSets.some((s) => s.id === rememberedToeic.id)
          ? rememberedToeic
          : (routeToeicSets[0] ?? toeicSets[0] ?? readingSets[0]);

    return { jlpt: jlptSet, toeic: toeicSet };
  }, [
    setsById,
    selectedSetIds,
    routeMeta.jlptSection,
    routeMeta.toeicSection,
    routeJlptSets,
    routeToeicSets,
    jlptSets,
    toeicSets,
    readingSets,
  ]);

  // Keep per-section memory in sync with currently active sets
  if (activeSets.jlpt) {
    lastSetBySectionRef.current[inferReadingSection(activeSets.jlpt)] =
      activeSets.jlpt.id;
  }
  if (activeSets.toeic) {
    lastSetBySectionRef.current[inferReadingSection(activeSets.toeic)] =
      activeSets.toeic.id;
  }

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
    examMode,
    selectedSetIds,
    sessionsBySetId,
    activeSets,
    panes,
    readingSets,
    mistakes,
    autoNotes,
  });
  latestRef.current = {
    activePane,
    furiganaMode,
    examMode,
    selectedSetIds,
    sessionsBySetId,
    activeSets,
    panes,
    readingSets,
    mistakes,
    autoNotes,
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
        const setId = latestRef.current.activeSets[pane]?.id ?? latestRef.current.selectedSetIds[pane];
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

      // Ensure every set with elapsed > 0 persists its timer even before first answer/highlight
      for (const [setId, elapsed] of Object.entries(elapsedBySetRef.current)) {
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

  // Keep activePane & persisted selectedSetIds synchronized when route changes
  useEffect(() => {
    const resolvedIds: Record<PaneKey, string> = {
      jlpt: activeSets.jlpt.id,
      toeic: activeSets.toeic.id,
    };
    const idsChanged =
      selectedSetIds.jlpt !== resolvedIds.jlpt ||
      selectedSetIds.toeic !== resolvedIds.toeic;

    if (idsChanged) {
      latestRef.current.selectedSetIds = resolvedIds;
      setSelectedSetIds(resolvedIds);
    }

    if (routeMeta.mode === 'single' && routeMeta.pane && activePane !== routeMeta.pane) {
      setActivePane(routeMeta.pane);
      setIsPaused(false);
    }

    notifyTimerListeners();
  }, [route, routeMeta.mode, routeMeta.pane, activeSets.jlpt.id, activeSets.toeic.id, selectedSetIds.jlpt, selectedSetIds.toeic, activePane, notifyTimerListeners]);

  const activePaneSubmitted = panes[activePane].submitted;
  const isTimerRunning = !isPaused && !activePaneSubmitted;

  // 1-second interval updates ONLY ref + subscribed ColumnTimer displays (zero localStorage churn)
  useEffect(() => {
    if (!isTimerRunning) return;

    const id = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      const currentSet = latestRef.current.activeSets[activePane];
      const nextElapsed = (elapsedBySetRef.current[currentSet.id] ?? 0) + 1;
      elapsedBySetRef.current[currentSet.id] = nextElapsed;
      notifyTimerListeners();

      if (
        latestRef.current.examMode &&
        !latestRef.current.panes[activePane].submitted &&
        nextElapsed >= currentSet.targetTimeSec
      ) {
        submitPaneRef.current(activePane);
      }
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

  const flushActiveElapsed = useCallback(() => {
    const current = latestRef.current;
    let changed = false;
    const nextSessions: Record<string, PaneSessionState> = {
      ...current.sessionsBySetId,
    };

    for (const paneKey of ['jlpt', 'toeic'] as const) {
      const set = current.activeSets[paneKey];
      if (!set) continue;
      const elapsed = elapsedBySetRef.current[set.id] ?? 0;
      const existing = nextSessions[set.id];
      if (existing) {
        if (existing.elapsedSec !== elapsed) {
          nextSessions[set.id] = { ...existing, elapsedSec: elapsed };
          changed = true;
        }
      } else if (elapsed > 0) {
        nextSessions[set.id] = {
          ...createDefaultPaneState(set),
          elapsedSec: elapsed,
        };
        changed = true;
      }
    }

    if (changed) {
      setSessionsBySetId(nextSessions);
      persistSession({ sessionsBySetId: nextSessions });
    } else {
      persistSession();
    }
  }, [persistSession]);

  const selectSet = useCallback(
    (pane: PaneKey, setId: string) => {
      const target = latestRef.current.readingSets.find(
        (s) => s.id === setId && isSetForPane(s, pane),
      );
      if (!target) return;

      const prevSet = latestRef.current.activeSets[pane];
      if (prevSet?.id === setId) return;

      // Flush previous set's elapsed seconds before switching
      flushActiveElapsed();

      lastSetBySectionRef.current[inferReadingSection(target)] = target.id;
      const nextSelected = { ...latestRef.current.selectedSetIds, [pane]: setId };
      latestRef.current.selectedSetIds = nextSelected;
      persistSession({ selectedSetIds: nextSelected });
      setSelectedSetIds(nextSelected);
      setActivePane(pane);
      setIsPaused(false);
      notifyTimerListeners();
    },
    [flushActiveElapsed, persistSession, notifyTimerListeners],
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
        if (curr.eliminatedOptions?.[questionId]?.includes(optionIndex)) {
          return curr;
        }
        return {
          ...curr,
          answers: { ...curr.answers, [questionId]: optionIndex },
        };
      });
    },
    [updateCurrentSetSession],
  );

  const toggleEliminateOption = useCallback(
    (pane: PaneKey, questionId: string, optionIndex: number) => {
      updateCurrentSetSession(pane, (curr) => {
        if (curr.submitted) return curr;
        const prevMap = curr.eliminatedOptions ?? {};
        const prevList = prevMap[questionId] ?? [];
        const exists = prevList.includes(optionIndex);
        const nextList = exists
          ? prevList.filter((i) => i !== optionIndex)
          : [...prevList, optionIndex];

        const nextMap: Record<string, number[]> = { ...prevMap };
        if (nextList.length > 0) {
          nextMap[questionId] = nextList;
        } else {
          delete nextMap[questionId];
        }

        let nextAnswers = curr.answers;
        if (!exists && curr.answers[questionId] === optionIndex) {
          nextAnswers = { ...curr.answers };
          delete nextAnswers[questionId];
        }

        const nextSession: PaneSessionState = {
          ...curr,
          answers: nextAnswers,
        };
        if (Object.keys(nextMap).length > 0) {
          nextSession.eliminatedOptions = nextMap;
        } else {
          delete nextSession.eliminatedOptions;
        }
        return nextSession;
      });
    },
    [updateCurrentSetSession],
  );

  const toggleUncertainQuestion = useCallback(
    (pane: PaneKey, questionId: string) => {
      updateCurrentSetSession(pane, (curr) => {
        if (curr.submitted) return curr;
        const prevList = curr.uncertainQuestionIds ?? [];
        const exists = prevList.includes(questionId);
        const nextList = exists
          ? prevList.filter((id) => id !== questionId)
          : [...prevList, questionId];

        const nextSession: PaneSessionState = { ...curr };
        if (nextList.length > 0) {
          nextSession.uncertainQuestionIds = nextList;
        } else {
          delete nextSession.uncertainQuestionIds;
        }
        return nextSession;
      });
    },
    [updateCurrentSetSession],
  );

  const setExamMode = useCallback((enabled: boolean) => {
    setExamModeState(enabled);
    latestRef.current.examMode = enabled;
    if (
      enabled &&
      !latestRef.current.panes[latestRef.current.activePane].submitted
    ) {
      setIsPaused(false);
    }
  }, []);

  const submitPane = useCallback(
    (pane: PaneKey) => {
      const currentSet = latestRef.current.activeSets[pane];
      const currentSession = latestRef.current.panes[pane];
      if (currentSession.submitted) return;

      const finalElapsed = elapsedBySetRef.current[currentSet.id] ?? 0;
      const now = Date.now();
      const uncertainIds =
        currentSession.uncertainQuestionIds &&
        currentSession.uncertainQuestionIds.length > 0
          ? new Set(currentSession.uncertainQuestionIds)
          : undefined;

      // Guard synchronously against duplicate auto-submit on consecutive timer ticks
      latestRef.current.panes = {
        ...latestRef.current.panes,
        [pane]: { ...currentSession, submitted: true, elapsedSec: finalElapsed },
      };

      const nextMistakes = captureMistakes(
        currentSet,
        currentSession.answers,
        latestRef.current.mistakes,
        now,
        uncertainIds,
      );

      if (nextMistakes !== latestRef.current.mistakes) {
        const res = saveToStorageWithResult(MISTAKES_STORAGE_KEY, nextMistakes);
        if (!res.ok) {
          setStorageWarning(res.errorMessage);
        }
        latestRef.current.mistakes = nextMistakes;
        setMistakes(nextMistakes);
      }

      const nextAutoNotes = captureAutoNotes(
        currentSet,
        currentSession.answers,
        latestRef.current.autoNotes,
        now,
        uncertainIds,
      );

      if (nextAutoNotes !== latestRef.current.autoNotes) {
        const notesRes = saveToStorageWithResult(NOTES_STORAGE_KEY, nextAutoNotes);
        if (!notesRes.ok) {
          setStorageWarning(notesRes.errorMessage);
        }
        latestRef.current.autoNotes = nextAutoNotes;
        setAutoNotes(nextAutoNotes);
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
  submitPaneRef.current = submitPane;

  const resetPane = useCallback(
    (pane: PaneKey) => {
      const setId = latestRef.current.activeSets[pane].id;
      elapsedBySetRef.current[setId] = 0;
      notifyTimerListeners();
      updateCurrentSetSession(pane, (curr) => ({
        answers: {},
        submitted: false,
        elapsedSec: 0,
        highlights: curr.highlights,
        activePassageId: curr.activePassageId,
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
      incomingNotes?: AutoNoteEntry[],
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

      let notesResult: MergeAutoNotesResult | undefined;
      let nextAutoNotes = current.autoNotes;
      if (incomingNotes !== undefined) {
        notesResult = mergeAutoNotes(current.autoNotes, incomingNotes, strategy);
        nextAutoNotes = notesResult.merged;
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
        routeMeta,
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
      if (incomingNotes !== undefined) {
        entriesToSave.push({ key: NOTES_STORAGE_KEY, value: nextAutoNotes });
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
        latestRef.current.mistakes = nextMistakes;
        setMistakes(nextMistakes);
      }
      if (incomingNotes !== undefined) {
        latestRef.current.autoNotes = nextAutoNotes;
        setAutoNotes(nextAutoNotes);
      }
      setSessionsBySetId(nextSessions);
      setSelectedSetIds(nextSelectedSetIds);
      setStorageWarning(null);
      setNowMs(Date.now());
      notifyTimerListeners();

      return { ok: true, setsResult, mistakesResult, notesResult };
    },
    [buildPersistedSession, notifyTimerListeners, routeMeta],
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
    latestRef.current.mistakes = nextMistakes;
    setMistakes(nextMistakes);
  }, []);

  const deleteAutoNote = useCallback((entryId: string) => {
    const nextNotes = latestRef.current.autoNotes.filter(
      (entry) => entry.id !== entryId,
    );
    const res = saveToStorageWithResult(NOTES_STORAGE_KEY, nextNotes);
    if (!res.ok) {
      setStorageWarning(res.errorMessage);
      return;
    }
    latestRef.current.autoNotes = nextNotes;
    setAutoNotes(nextNotes);
  }, []);

  const clearAutoNotes = useCallback(() => {
    const res = saveToStorageWithResult(NOTES_STORAGE_KEY, []);
    if (!res.ok) {
      setStorageWarning(res.errorMessage);
      return;
    }
    latestRef.current.autoNotes = [];
    setAutoNotes([]);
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
      notes: latestRef.current.autoNotes,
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
    routeJlptSets,
    routeToeicSets,
    activeSets,
    activePane,
    furiganaMode,
    setFuriganaMode,
    examMode,
    setExamMode,
    panes,
    isPaused,
    isTimerRunning,
    timerStore: timerStoreRef.current,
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
  };
}

export function useElapsedSeconds(timerStore: TimerStore, pane: PaneKey): number {
  return useSyncExternalStore(
    timerStore.subscribe,
    () => timerStore.getElapsed(pane),
    () => timerStore.getElapsed(pane),
  );
}
