import {
  MAX_PHRASES,
  type AppMode,
  type MultiCounterSession,
  type PhraseItem,
  type PhraseStatus,
  type ThemeMode,
} from '../types/counter';

const SESSION_STORAGE_KEY = 'tekrarshomar_session_v2';
const LEGACY_SESSION_KEY = 'tekrarshomar_session_v1';
const THEME_STORAGE_KEY = 'tekrarshomar_theme_v1';
const VIBRATION_STORAGE_KEY = 'zekrshomar_vibration_enabled_v1';

const IDB_NAME = 'tekrarshomar_db';
const IDB_VERSION = 1;
const IDB_STORE = 'kv';
const IDB_SESSION_KEY = 'session_v2';

const VALID_PHRASE_STATUSES: ReadonlySet<PhraseStatus> = new Set([
  'running',
  'paused',
  'completed',
]);

export function createPhraseId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `phrase_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createDefaultSession(): MultiCounterSession {
  const firstId = createPhraseId();
  return {
    mode: 'setup',
    activeId: firstId,
    items: [
      {
        id: firstId,
        phrase: '',
        total: 33,
        remaining: 33,
        completed: 0,
        status: 'running',
      },
    ],
  };
}

function sanitizeItem(raw: unknown): PhraseItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<PhraseItem>;
  const id = typeof candidate.id === 'string' && candidate.id ? candidate.id : createPhraseId();
  const phrase = typeof candidate.phrase === 'string' ? candidate.phrase : '';
  const total =
    typeof candidate.total === 'number' && Number.isSafeInteger(candidate.total) && candidate.total >= 1
      ? candidate.total
      : 33;

  const rawCompleted =
    typeof candidate.completed === 'number' &&
    Number.isSafeInteger(candidate.completed) &&
    candidate.completed >= 0 &&
    candidate.completed <= total
      ? candidate.completed
      : 0;

  const remaining = total - rawCompleted;
  let status: PhraseStatus =
    typeof candidate.status === 'string' && VALID_PHRASE_STATUSES.has(candidate.status as PhraseStatus)
      ? (candidate.status as PhraseStatus)
      : 'running';

  if (remaining === 0) {
    status = 'completed';
  } else if (status === 'completed') {
    status = 'running';
  }

  return {
    id,
    phrase,
    total,
    remaining,
    completed: rawCompleted,
    status,
  };
}

function parseSessionObject(parsed: unknown): MultiCounterSession | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const candidate = parsed as Partial<MultiCounterSession>;
  if (!Array.isArray(candidate.items)) return null;

  const sanitizedItems = candidate.items
    .map(sanitizeItem)
    .filter((item): item is PhraseItem => item !== null)
    .slice(0, MAX_PHRASES);

  if (sanitizedItems.length === 0) return null;

  let mode: AppMode = candidate.mode === 'counting' ? 'counting' : 'setup';
  const validCountingItems = sanitizedItems.filter((item) => item.phrase.trim().length > 0);
  if (mode === 'counting' && validCountingItems.length === 0) {
    mode = 'setup';
  }

  const finalItems = mode === 'counting' ? validCountingItems : sanitizedItems;
  const activeExists = finalItems.some((item) => item.id === candidate.activeId);

  return {
    mode,
    items: finalItems,
    activeId: activeExists ? (candidate.activeId as string) : finalItems[0].id,
  };
}

export function hasLocalSessionSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(
      window.localStorage.getItem(SESSION_STORAGE_KEY) ||
        window.localStorage.getItem(LEGACY_SESSION_KEY),
    );
  } catch {
    return false;
  }
}

export function loadSession(): MultiCounterSession {
  if (typeof window === 'undefined') {
    return createDefaultSession();
  }

  try {
    const rawV2 = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (rawV2) {
      const parsed = parseSessionObject(JSON.parse(rawV2));
      if (parsed) return parsed;
    }

    const rawV1 = window.localStorage.getItem(LEGACY_SESSION_KEY);
    if (rawV1) {
      const legacy = JSON.parse(rawV1) as {
        phrase?: string;
        total?: number;
        completed?: number;
        status?: string;
      };
      if (legacy && typeof legacy === 'object') {
        const item = sanitizeItem({
          id: createPhraseId(),
          phrase: legacy.phrase ?? '',
          total: legacy.total ?? 33,
          completed: legacy.completed ?? 0,
          status:
            legacy.status === 'paused' || legacy.status === 'completed'
              ? legacy.status
              : 'running',
        });
        if (item) {
          const mode: AppMode =
            legacy.status && legacy.status !== 'idle' && item.phrase.trim() ? 'counting' : 'setup';
          return {
            mode,
            items: [item],
            activeId: item.id,
          };
        }
      }
    }
  } catch {
    // Fall back to default session
  }

  return createDefaultSession();
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

async function writeSessionToIndexedDB(session: MultiCounterSession): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(session, IDB_SESSION_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB unavailability in restricted contexts
  }
}

export async function restoreSessionFromIndexedDB(): Promise<MultiCounterSession | null> {
  try {
    const db = await openDatabase();
    const record = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_SESSION_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return parseSessionObject(record);
  } catch {
    return null;
  }
}

export async function requestPersistentStorage(): Promise<void> {
  if (typeof navigator === 'undefined') return;
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      const alreadyPersisted =
        typeof navigator.storage.persisted === 'function'
          ? await navigator.storage.persisted()
          : false;
      if (!alreadyPersisted) {
        await navigator.storage.persist();
      }
    }
  } catch {
    // Ignore
  }
}

export function saveSession(session: MultiCounterSession): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota or privacy-mode errors silently
  }
  void writeSessionToIndexedDB(session);
}

export function loadTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore
  }
}


export function loadVibrationEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(VIBRATION_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function saveVibrationEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VIBRATION_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
}
