import { useCallback, useEffect, useRef, useState } from 'react';
import type { PaneKey, StudySection } from '../types/reading';

export type WorkspaceRoute =
  | 'dual'
  | 'jlpt-dokkai'
  | 'jlpt-bunpou'
  | 'toeic-part5'
  | 'toeic-part6'
  | 'toeic-part7';

export interface WorkspaceRouteMeta {
  id: WorkspaceRoute;
  path: string;
  label: string;
  mode: 'dual' | 'single';
  pane?: PaneKey;
  jlptSection?: StudySection;
  toeicSection?: StudySection;
  group: 'dual' | 'jlpt' | 'toeic';
}

export const WORKSPACE_ROUTES: readonly WorkspaceRouteMeta[] = [
  {
    id: 'dual',
    path: '/',
    label: 'Song song',
    mode: 'dual',
    jlptSection: 'dokkai',
    toeicSection: 'part7',
    group: 'dual',
  },
  {
    id: 'jlpt-dokkai',
    path: '/jlpt/dokkai',
    label: 'JLPT Đọc hiểu',
    mode: 'single',
    pane: 'jlpt',
    jlptSection: 'dokkai',
    group: 'jlpt',
  },
  {
    id: 'jlpt-bunpou',
    path: '/jlpt/bunpou',
    label: 'JLPT Bunpou',
    mode: 'single',
    pane: 'jlpt',
    jlptSection: 'bunpou',
    group: 'jlpt',
  },
  {
    id: 'toeic-part5',
    path: '/toeic/part5',
    label: 'Part 5',
    mode: 'single',
    pane: 'toeic',
    toeicSection: 'part5',
    group: 'toeic',
  },
  {
    id: 'toeic-part6',
    path: '/toeic/part6',
    label: 'Part 6',
    mode: 'single',
    pane: 'toeic',
    toeicSection: 'part6',
    group: 'toeic',
  },
  {
    id: 'toeic-part7',
    path: '/toeic/part7',
    label: 'Part 7',
    mode: 'single',
    pane: 'toeic',
    toeicSection: 'part7',
    group: 'toeic',
  },
] as const;

const ROUTE_BY_PATH = new Map<string, WorkspaceRoute>(
  WORKSPACE_ROUTES.map((item) => [item.path, item.id]),
);

const META_BY_ID = new Map<WorkspaceRoute, WorkspaceRouteMeta>(
  WORKSPACE_ROUTES.map((item) => [item.id, item]),
);

/**
 * Pure pathname parser supporting the 6 workspace slugs.
 * Strips query/hash, normalizes casing & trailing slashes, and falls back safely to 'dual'.
 */
export function parseWorkspaceRoute(pathname: string): WorkspaceRoute {
  if (!pathname) return 'dual';
  const clean = pathname.split(/[?#]/)[0].trim().toLowerCase();
  const normalized =
    clean.length > 1 ? clean.replace(/\/+$/, '') : clean || '/';
  return ROUTE_BY_PATH.get(normalized) ?? 'dual';
}

export function getRouteMeta(route: WorkspaceRoute): WorkspaceRouteMeta {
  return META_BY_ID.get(route) ?? WORKSPACE_ROUTES[0];
}

function readCurrentRoute(): WorkspaceRoute {
  if (typeof window === 'undefined') return 'dual';
  return parseWorkspaceRoute(window.location.pathname);
}

/**
 * Lightweight zero-dependency SPA router hook backed by history.pushState + popstate.
 * Invokes `onBeforeNavigate` right before route changes (to cancel TTS & flush timers).
 */
export function useWorkspaceRoute(onBeforeNavigate?: () => void) {
  const [route, setRoute] = useState<WorkspaceRoute>(readCurrentRoute);
  const beforeNavigateRef = useRef(onBeforeNavigate);
  beforeNavigateRef.current = onBeforeNavigate;

  useEffect(() => {
    const handlePopState = () => {
      beforeNavigateRef.current?.();
      setRoute(readCurrentRoute());
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigate = useCallback((path: string) => {
    const nextRoute = parseWorkspaceRoute(path);
    const nextMeta = getRouteMeta(nextRoute);

    if (typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      if (currentPath !== nextMeta.path) {
        beforeNavigateRef.current?.();
        window.history.pushState(null, '', nextMeta.path);
      } else {
        const currentRoute = parseWorkspaceRoute(currentPath);
        if (currentRoute === nextRoute) return;
        beforeNavigateRef.current?.();
      }
    }

    setRoute(nextRoute);
  }, []);

  return {
    route,
    routeMeta: getRouteMeta(route),
    navigate,
  };
}
