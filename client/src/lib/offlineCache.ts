/**
 * Zero-dependency IndexedDB offline cache for SE-file.
 * Stores API GET snapshots (courses, chapters, slides, questions, user profile)
 * so the entire study & practice platform works seamlessly offline.
 */

const DB_NAME = 'sefile-offline-db';
const DB_VERSION = 1;
const STORE_NAME = 'api_cache';
const META_KEY = 'sefile:lastOfflineSync';
const USER_KEY = 'sefile:cachedUser';

interface CacheEntry<T = unknown> {
  key: string;
  value: T;
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

export async function cacheSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const entry: CacheEntry<T> = { key, value, updatedAt: Date.now() };
      tx.objectStore(STORE_NAME).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      localStorage.setItem(`sefile-cache:${key}`, JSON.stringify(value));
    } catch {
      // Storage quota exceeded — ignore gracefully
    }
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const db = await openDb();
    const result = await new Promise<CacheEntry<T> | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result as CacheEntry<T> | undefined);
      req.onerror = () => reject(req.error);
    });
    if (result && result.value !== undefined) return result.value;
  } catch {
    // Fallback to localStorage below
  }
  try {
    const raw = localStorage.getItem(`sefile-cache:${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function cacheClear(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(META_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // ignore
  }
}

export function getCachedUser<T>(): T | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function setCachedUser<T>(user: T | null): void {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch {
    // ignore
  }
}

export function getLastOfflineSync(): number | null {
  try {
    const raw = localStorage.getItem(META_KEY);
    return raw ? Number(raw) : null;
  } catch {
    return null;
  }
}

export function markOfflineSynced(): void {
  try {
    localStorage.setItem(META_KEY, String(Date.now()));
  } catch {
    // ignore
  }
}

/**
 * Prefetch all courses, chapters, study notes, and practice questions
 * into IndexedDB so the user can study 100% offline.
 */
export async function syncAllCoursesForOffline(
  fetcher: <T>(path: string) => Promise<T>,
  onProgress?: (done: number, total: number, label: string) => void
): Promise<{ courses: number; chapters: number }> {
  onProgress?.(0, 1, 'Loading course list...');
  const listRes = await fetcher<{ courses: Array<{ id: string; title: string }> }>('/courses');
  const courses = listRes.courses || [];
  let totalChapters = 0;
  let step = 0;
  const totalSteps = Math.max(1, courses.length);

  for (const c of courses) {
    onProgress?.(step, totalSteps, `Saving ${c.title}...`);
    try {
      const detail = await fetcher<{
        course: { id: string; title: string; chapters?: Array<{ id: string }> };
      }>(`/courses/${c.id}`);
      const chapters = detail.course?.chapters || [];
      totalChapters += chapters.length;
      for (const ch of chapters) {
        await fetcher(`/courses/${c.id}/practice-questions?chapterId=${encodeURIComponent(ch.id)}`).catch(() => {});
      }
      await fetcher(`/courses/${c.id}/real-exams`).catch(() => {});
    } catch {
      // Keep syncing remaining courses
    }
    step += 1;
    onProgress?.(step, totalSteps, `Saved ${c.title}`);
  }

  // Also cache analytics/dashboard snapshot lightly
  await fetcher('/analytics/dashboard').catch(() => {});
  await fetcher('/questions?page=1&limit=100').catch(() => {});

  markOfflineSynced();
  return { courses: courses.length, chapters: totalChapters };
}
