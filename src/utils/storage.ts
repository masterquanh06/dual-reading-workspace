export type StorageWriteResult =
  | { ok: true }
  | { ok: false; isQuotaExceeded: boolean; errorMessage: string };

function isQuotaError(err: unknown): boolean {
  if (typeof DOMException !== 'undefined' && err instanceof DOMException) {
    return (
      err.name === 'QuotaExceededError' ||
      err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err.code === 22 ||
      err.code === 1014
    );
  }
  if (err && typeof err === 'object') {
    const maybe = err as { name?: unknown; message?: unknown; code?: unknown };
    if (
      maybe.name === 'QuotaExceededError' ||
      maybe.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      maybe.code === 22 ||
      maybe.code === 1014
    ) {
      return true;
    }
    if (
      typeof maybe.message === 'string' &&
      /quota/i.test(maybe.message)
    ) {
      return true;
    }
  }
  return false;
}

export function loadFromStorage<T>(
  key: string,
  fallback: T,
  isValid?: (value: unknown) => value is T,
): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return fallback;
    if (isValid && !isValid(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function saveToStorageWithResult<T>(
  key: string,
  value: T,
): StorageWriteResult {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    const quota = isQuotaError(err);
    return {
      ok: false,
      isQuotaExceeded: quota,
      errorMessage: quota
        ? 'Bộ nhớ trình duyệt (localStorage) đã đầy. Hãy Export Backup và xóa bớt dữ liệu cũ trước khi import thêm.'
        : 'Không thể ghi dữ liệu vào localStorage của trình duyệt.',
    };
  }
}

export function saveToStorage<T>(key: string, value: T): boolean {
  return saveToStorageWithResult(key, value).ok;
}

export function removeFromStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage unavailability errors
  }
}

/**
 * Writes multiple keys atomically in best-effort order and rolls back previous values
 * if any later write fails (e.g., QuotaExceededError).
 */
export function saveStorageEntriesAtomic(
  entries: Array<{ key: string; value: unknown }>,
): StorageWriteResult {
  const previousRaw: Array<{ key: string; raw: string | null }> = [];

  for (const entry of entries) {
    let prev: string | null = null;
    try {
      prev = window.localStorage.getItem(entry.key);
    } catch {
      prev = null;
    }

    const res = saveToStorageWithResult(entry.key, entry.value);
    if (!res.ok) {
      // Roll back every key already written in this batch
      for (let i = previousRaw.length - 1; i >= 0; i -= 1) {
        const snapshot = previousRaw[i];
        try {
          if (snapshot.raw === null) {
            window.localStorage.removeItem(snapshot.key);
          } else {
            window.localStorage.setItem(snapshot.key, snapshot.raw);
          }
        } catch {
          // Best-effort rollback
        }
      }
      return res;
    }
    previousRaw.push({ key: entry.key, raw: prev });
  }

  return { ok: true };
}
