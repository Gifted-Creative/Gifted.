/**
 * High-performance non-blocking asynchronous storage persistence queue.
 * Defers heavy JSON serialization and localStorage I/O to browser idle time
 * so React user interactions, animations, and typing stay at 60-120fps.
 */

const safeSetItem = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`[Storage] Failed to persist ${key}:`, err);
  }
};

type PendingValue = string | (() => string);

const pendingWrites = new Map<string, PendingValue>();
let idleCallbackId: number | null = null;
let timeoutFallbackId: any = null;

const flushWrites = () => {
  idleCallbackId = null;
  timeoutFallbackId = null;

  if (pendingWrites.size === 0) return;

  pendingWrites.forEach((val, key) => {
    try {
      const resolved = typeof val === 'function' ? val() : val;
      safeSetItem(key, resolved);
    } catch (e) {
      console.warn(`[storageQueue] Failed to persist key ${key}:`, e);
    }
  });

  pendingWrites.clear();
};

/**
 * Queue a key-value pair to be saved during the next idle period.
 * Supports passing a getter function so JSON.stringify is only evaluated
 * when the disk write actually executes.
 */
export const scheduleStorageSave = (key: string, valueOrGetter: PendingValue) => {
  pendingWrites.set(key, valueOrGetter);

  if (idleCallbackId !== null || timeoutFallbackId !== null) {
    return;
  }

  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    idleCallbackId = (window as any).requestIdleCallback(flushWrites, { timeout: 400 });
  } else if (typeof window !== 'undefined') {
    timeoutFallbackId = setTimeout(flushWrites, 100);
  } else {
    flushWrites();
  }
};

/**
 * Flush any pending writes immediately (e.g. before page reload or tab switch).
 */
export const flushStorageQueueImmediate = () => {
  if (typeof window !== 'undefined' && idleCallbackId !== null && 'cancelIdleCallback' in window) {
    (window as any).cancelIdleCallback(idleCallbackId);
  }
  if (timeoutFallbackId !== null) {
    clearTimeout(timeoutFallbackId);
  }
  flushWrites();
};

// Auto-flush on beforeunload and visibility change to guarantee zero data loss
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', flushStorageQueueImmediate);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushStorageQueueImmediate();
    }
  });
}
