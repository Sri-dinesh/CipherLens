export type ThemeMode = 'light' | 'dark';

export interface PlaybackPrefs {
  speed: number;
  instantMode: boolean;
  detailLevel: 'overview' | 'round' | 'operation' | 'inspector';
}

export interface PersistedState {
  version: number;
  theme: ThemeMode;
  bookmarks: string[];
  recentlyViewed: { slug: string; visitedAt: number }[];
  completed: string[];
  notes: Record<string, string>;
  savedInputs: Record<string, Record<string, string>>;
  playbackPrefs: PlaybackPrefs;
}

const STORAGE_KEY = 'cipherlens.learning.v1';
const CURRENT_VERSION = 1;

export const DEFAULT_PERSISTED_STATE: PersistedState = {
  version: CURRENT_VERSION,
  theme: 'light',
  bookmarks: [],
  recentlyViewed: [],
  completed: [],
  notes: {},
  savedInputs: {},
  playbackPrefs: {
    speed: 1,
    instantMode: false,
    detailLevel: 'operation',
  },
};

function sanitizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === 'string' && item.length > 0).slice(0, 120);
}

function sanitizeState(raw: unknown): PersistedState {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PERSISTED_STATE };
  }
  const obj = raw as Record<string, unknown>;
  const theme: ThemeMode = obj.theme === 'dark' ? 'dark' : 'light';
  const bookmarks = sanitizeStringArray(obj.bookmarks);
  const completed = sanitizeStringArray(obj.completed);

  const recentlyViewed: { slug: string; visitedAt: number }[] = [];
  if (Array.isArray(obj.recentlyViewed)) {
    for (const item of obj.recentlyViewed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as Record<string, unknown>).slug === 'string' &&
        typeof (item as Record<string, unknown>).visitedAt === 'number'
      ) {
        recentlyViewed.push({
          slug: (item as Record<string, unknown>).slug as string,
          visitedAt: (item as Record<string, unknown>).visitedAt as number,
        });
      }
    }
  }

  const notes: Record<string, string> = {};
  if (obj.notes && typeof obj.notes === 'object' && !Array.isArray(obj.notes)) {
    for (const [k, v] of Object.entries(obj.notes as Record<string, unknown>)) {
      if (typeof v === 'string') {
        notes[k] = v.slice(0, 10000);
      }
    }
  }

  const savedInputs: Record<string, Record<string, string>> = {};
  if (obj.savedInputs && typeof obj.savedInputs === 'object' && !Array.isArray(obj.savedInputs)) {
    for (const [slug, rec] of Object.entries(obj.savedInputs as Record<string, unknown>)) {
      if (rec && typeof rec === 'object' && !Array.isArray(rec)) {
        const cleanRec: Record<string, string> = {};
        for (const [field, val] of Object.entries(rec as Record<string, unknown>)) {
          if (typeof val === 'string') {
            cleanRec[field] = val.slice(0, 2000);
          }
        }
        savedInputs[slug] = cleanRec;
      }
    }
  }

  const rawPrefs =
    obj.playbackPrefs && typeof obj.playbackPrefs === 'object'
      ? (obj.playbackPrefs as Record<string, unknown>)
      : {};
  const speed =
    typeof rawPrefs.speed === 'number' && rawPrefs.speed >= 0.25 && rawPrefs.speed <= 4
      ? rawPrefs.speed
      : 1;
  const instantMode = typeof rawPrefs.instantMode === 'boolean' ? rawPrefs.instantMode : false;
  const detailLevel =
    rawPrefs.detailLevel === 'overview' ||
    rawPrefs.detailLevel === 'round' ||
    rawPrefs.detailLevel === 'operation' ||
    rawPrefs.detailLevel === 'inspector'
      ? rawPrefs.detailLevel
      : 'operation';

  return {
    version: CURRENT_VERSION,
    theme,
    bookmarks,
    recentlyViewed: recentlyViewed.slice(0, 20),
    completed,
    notes,
    savedInputs,
    playbackPrefs: { speed, instantMode, detailLevel },
  };
}

export function loadPersistedState(storage?: Storage): PersistedState {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return { ...DEFAULT_PERSISTED_STATE };
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PERSISTED_STATE };
    const parsed = JSON.parse(raw);
    return sanitizeState(parsed);
  } catch {
    return { ...DEFAULT_PERSISTED_STATE };
  }
}

export function savePersistedState(state: PersistedState, storage?: Storage): boolean {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return false;
    target.setItem(STORAGE_KEY, JSON.stringify({ ...state, version: CURRENT_VERSION }));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedState(storage?: Storage): PersistedState {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (target) {
      target.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore storage errors in restricted environments
  }
  return { ...DEFAULT_PERSISTED_STATE };
}
