import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  loadFromStorage,
  removeFromStorage,
  saveToStorage,
} from '../utils/storage';

describe('storage utilities', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves and loads JSON values reliably', () => {
    const data = { count: 3, tags: ['jlpt', 'toeic'] };
    expect(saveToStorage('test-key', data)).toBe(true);
    expect(loadFromStorage('test-key', { count: 0, tags: [] })).toEqual(data);
  });

  it('returns fallback when key does not exist or JSON is corrupted', () => {
    const fallback = { mode: 'peek' };
    expect(loadFromStorage('missing', fallback)).toEqual(fallback);

    window.localStorage.setItem('corrupt', '{not valid json!!!');
    expect(loadFromStorage('corrupt', fallback)).toEqual(fallback);
  });

  it('returns fallback when stored JSON fails schema validator', () => {
    window.localStorage.setItem('typed', JSON.stringify({ version: 99 }));
    const fallback = { version: 1 as const };
    const isValid = (v: unknown): v is { version: 1 } =>
      Boolean(v && typeof v === 'object' && (v as { version?: unknown }).version === 1);

    expect(loadFromStorage('typed', fallback, isValid)).toEqual(fallback);
  });

  it('handles localStorage exceptions without crashing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    expect(saveToStorage('k', { a: 1 })).toBe(false);
    expect(loadFromStorage('k', 'default')).toBe('default');
  });

  it('removes keys cleanly', () => {
    saveToStorage('rm-key', 'value');
    removeFromStorage('rm-key');
    expect(loadFromStorage('rm-key', 'fallback')).toBe('fallback');
  });
});
