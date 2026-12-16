'use client';

import React, { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from 'react';
import {
  clearPersistedState,
  DEFAULT_PERSISTED_STATE,
  loadPersistedState,
  PersistedState,
  PlaybackPrefs,
  savePersistedState,
  ThemeMode,
} from '@/lib/storage';

interface LearningContextValue {
  state: PersistedState;
  hydrated: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  toggleBookmark: (slug: string) => void;
  toggleCompleted: (slug: string) => void;
  recordVisit: (slug: string) => void;
  setNote: (slug: string, note: string) => void;
  saveAlgorithmInputs: (slug: string, inputs: Record<string, string>) => void;
  updatePlaybackPrefs: (prefs: Partial<PlaybackPrefs>) => void;
  clearAllData: () => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

// Module-scoped external store backed by localStorage (prevents hydration races & effect setState)
let clientSnapshot: PersistedState | null = null;
const listeners = new Set<() => void>();

function ensureClientSnapshot(): PersistedState {
  if (clientSnapshot === null) {
    clientSnapshot = loadPersistedState();
  }
  return clientSnapshot;
}

function updateStore(updater: (prev: PersistedState) => PersistedState) {
  const prev = ensureClientSnapshot();
  const next = updater(prev);
  clientSnapshot = next;
  savePersistedState(next);
  listeners.forEach((fn) => fn());
}

function subscribeStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getClientSnapshot(): PersistedState {
  return ensureClientSnapshot();
}

function getServerSnapshot(): PersistedState {
  return DEFAULT_PERSISTED_STATE;
}

const subscribeEmpty = () => () => {};

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribeStore, getClientSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribeEmpty,
    () => true,
    () => false
  );

  // Sync theme class on document root
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [hydrated, state.theme]);

  const setTheme = useCallback((theme: ThemeMode) => {
    updateStore((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    updateStore((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const toggleBookmark = useCallback((slug: string) => {
    updateStore((prev) => {
      const exists = prev.bookmarks.includes(slug);
      const bookmarks = exists
        ? prev.bookmarks.filter((item) => item !== slug)
        : [slug, ...prev.bookmarks];
      return { ...prev, bookmarks };
    });
  }, []);

  const toggleCompleted = useCallback((slug: string) => {
    updateStore((prev) => {
      const exists = prev.completed.includes(slug);
      const completed = exists
        ? prev.completed.filter((item) => item !== slug)
        : [...prev.completed, slug];
      return { ...prev, completed };
    });
  }, []);

  const recordVisit = useCallback((slug: string) => {
    updateStore((prev) => {
      const existingTop = prev.recentlyViewed[0]?.slug;
      if (existingTop === slug) return prev;
      const filtered = prev.recentlyViewed.filter((entry) => entry.slug !== slug);
      const nextVisited = [{ slug, visitedAt: Date.now() }, ...filtered].slice(0, 16);
      return { ...prev, recentlyViewed: nextVisited };
    });
  }, []);

  const setNote = useCallback((slug: string, note: string) => {
    updateStore((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [slug]: note,
      },
    }));
  }, []);

  const saveAlgorithmInputs = useCallback((slug: string, inputs: Record<string, string>) => {
    updateStore((prev) => ({
      ...prev,
      savedInputs: {
        ...prev.savedInputs,
        [slug]: inputs,
      },
    }));
  }, []);

  const updatePlaybackPrefs = useCallback((prefs: Partial<PlaybackPrefs>) => {
    updateStore((prev) => ({
      ...prev,
      playbackPrefs: {
        ...prev.playbackPrefs,
        ...prefs,
      },
    }));
  }, []);

  const clearAllData = useCallback(() => {
    const fresh = clearPersistedState();
    clientSnapshot = fresh;
    listeners.forEach((fn) => fn());
  }, []);

  return (
    <LearningContext.Provider
      value={{
        state,
        hydrated,
        setTheme,
        toggleTheme,
        toggleBookmark,
        toggleCompleted,
        recordVisit,
        setNote,
        saveAlgorithmInputs,
        updatePlaybackPrefs,
        clearAllData,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used inside LearningProvider');
  }
  return ctx;
}
