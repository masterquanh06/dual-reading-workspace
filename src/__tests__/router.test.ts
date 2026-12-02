import { describe, expect, it } from 'vitest';
import {
  WORKSPACE_ROUTES,
  getRouteMeta,
  parseWorkspaceRoute,
} from '../utils/router';

describe('parseWorkspaceRoute', () => {
  it('parses all 6 workspace slugs accurately', () => {
    expect(parseWorkspaceRoute('/')).toBe('dual');
    expect(parseWorkspaceRoute('/jlpt/dokkai')).toBe('jlpt-dokkai');
    expect(parseWorkspaceRoute('/jlpt/bunpou')).toBe('jlpt-bunpou');
    expect(parseWorkspaceRoute('/toeic/part5')).toBe('toeic-part5');
    expect(parseWorkspaceRoute('/toeic/part6')).toBe('toeic-part6');
    expect(parseWorkspaceRoute('/toeic/part7')).toBe('toeic-part7');
  });

  it('normalizes trailing slashes, uppercase letters, and query/hash fragments', () => {
    expect(parseWorkspaceRoute('/jlpt/bunpou/')).toBe('jlpt-bunpou');
    expect(parseWorkspaceRoute('/TOEIC/PART5///')).toBe('toeic-part5');
    expect(parseWorkspaceRoute('/toeic/part6?mode=review#q2')).toBe('toeic-part6');
    expect(parseWorkspaceRoute('/JLPT/Dokkai#top')).toBe('jlpt-dokkai');
  });

  it('falls back safely to dual for empty or unknown paths', () => {
    expect(parseWorkspaceRoute('')).toBe('dual');
    expect(parseWorkspaceRoute('/jlpt/kanji')).toBe('dual');
    expect(parseWorkspaceRoute('/unknown/route')).toBe('dual');
    expect(parseWorkspaceRoute('/toeic/part8')).toBe('dual');
  });

  it('provides consistent metadata for all 6 routes', () => {
    expect(WORKSPACE_ROUTES).toHaveLength(6);
    expect(getRouteMeta('dual')).toMatchObject({
      path: '/',
      mode: 'dual',
      jlptSection: 'dokkai',
      toeicSection: 'part7',
    });
    expect(getRouteMeta('jlpt-bunpou')).toMatchObject({
      path: '/jlpt/bunpou',
      mode: 'single',
      pane: 'jlpt',
      jlptSection: 'bunpou',
    });
    expect(getRouteMeta('toeic-part5')).toMatchObject({
      path: '/toeic/part5',
      mode: 'single',
      pane: 'toeic',
      toeicSection: 'part5',
    });
  });
});
