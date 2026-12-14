"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { Dispatch, SetStateAction } from "react";

type Store<T> = {
  value: T;
  initialized: boolean;
  listeners: Set<() => void>;
};

const stores = new Map<string, Store<unknown>>();
const legacyDemoIds: Record<string, Set<string>> = {
  "pantrypal-pantry": new Set(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8"]),
  "pantrypal-shopping": new Set(["s1", "s2", "s3", "s4"]),
  "pantrypal-meal-plan": new Set(["m1", "m2", "m3", "m4"]),
  "pantrypal-favorites": new Set(["r1", "r2", "r3", "r4", "r5", "r6"]),
};

function getStore<T>(key: string, initialValue: T): Store<T> {
  let store = stores.get(key) as Store<T> | undefined;
  if (!store) {
    store = { value: initialValue, initialized: false, listeners: new Set() };
    stores.set(key, store);
  }
  return store;
}

function notify<T>(store: Store<T>) {
  store.listeners.forEach((listener) => listener());
}

function loadStore<T>(store: Store<T>, key: string) {
  if (store.initialized) return;
  store.initialized = true;
  try {
    const saved = window.localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved) as T;
      const demoIds = legacyDemoIds[key];
      store.value = demoIds && Array.isArray(parsed)
        ? parsed.filter((item: { id?: string }) => !item.id || !demoIds.has(item.id)) as T
        : parsed;
    }
  } catch (error) {
    console.error(`Could not load saved ${key} data.`, error);
  }
  notify(store);
}

function updateStore<T>(store: Store<T>, nextValue: SetStateAction<T>) {
  store.value = typeof nextValue === "function"
    ? (nextValue as (previous: T) => T)(store.value)
    : nextValue;
  notify(store);
}

export function usePersistentState<T>(key: string, initialValue: T): readonly [T, Dispatch<SetStateAction<T>>] {
  const store = getStore(key, initialValue);
  const subscribe = useCallback((listener: () => void) => {
    store.listeners.add(listener);
    return () => store.listeners.delete(listener);
  }, [store]);
  const getSnapshot = useCallback(() => store.value, [store]);
  const value = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    loadStore(store, key);
  }, [key, store]);

  useEffect(() => {
    if (!store.initialized || store.value !== value) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Could not save ${key} data.`, error);
    }
  }, [key, store, value]);

  const setValue = useCallback<Dispatch<SetStateAction<T>>>((nextValue) => {
    updateStore(store, nextValue);
  }, [store]);

  return [value, setValue] as const;
}
