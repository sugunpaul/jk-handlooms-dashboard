"use client";

/**
 * Tiny data-fetching cache for API reads (stale-while-revalidate, keyed by string).
 *
 *   const { data, error, loading, reload } = useResource("products?page=1", () => api.products.list({ page: 1 }));
 *   invalidate("products");   // after a write: every key starting with "products" refetches
 *
 * Components show cached data at once and refresh in the background, so moving between pages
 * stays quick while every view reflects what is in MongoDB. Pass `null` as the key to skip.
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { ApiError } from "../api";

interface Entry { data?: unknown; error?: ApiError; promise?: Promise<void>; at: number; stale: boolean }

const cache = new Map<string, Entry>();
const listeners = new Set<() => void>();
let version = 0;
const notify = () => { version += 1; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Data older than this is refetched when a component mounts or the tab regains focus. */
const FRESH_MS = 15_000;

function load(key: string, fetcher: () => Promise<unknown>) {
  const entry = cache.get(key) ?? { at: 0, stale: true };
  if (entry.promise) return entry.promise;
  const promise = fetcher()
    .then((data) => { cache.set(key, { data, at: Date.now(), stale: false }); })
    .catch((error: unknown) => {
      const apiError = error instanceof ApiError ? error : new ApiError("Something went wrong loading this data.", 0);
      cache.set(key, { ...cache.get(key), error: apiError, at: Date.now(), stale: false, promise: undefined });
    })
    .finally(notify);
  cache.set(key, { ...entry, promise });
  notify();
  return promise;
}

/** Marks every cached key that starts with one of `prefixes` as stale; mounted views refetch. */
export function invalidate(...prefixes: string[]) {
  let changed = false;
  for (const [key, entry] of cache) {
    if (prefixes.some((p) => key === p || key.startsWith(p))) { cache.set(key, { ...entry, stale: true }); changed = true; }
  }
  if (changed) notify();
}

/** Drops everything (sign-out). */
export function clearResources() { cache.clear(); notify(); }

export function useResource<T>(key: string | null, fetcher: () => Promise<T>) {
  useSyncExternalStore(subscribe, () => version, () => 0);
  const entry = key ? cache.get(key) : undefined;
  // `fetcher` is a fresh closure every render; only the key decides when to fetch.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(() => (key ? load(key, fetcher) : Promise.resolve()), [key]);

  // Re-checked whenever the entry changes: loads when missing, invalidated or older than FRESH_MS.
  useEffect(() => {
    if (!key) return;
    const e = cache.get(key);
    if ((!e || e.stale || Date.now() - e.at > FRESH_MS) && !e?.promise) void run();
  }, [key, entry, run]);

  useEffect(() => {
    if (!key) return;
    const onFocus = () => { if (document.visibilityState === "visible") { const e = cache.get(key); if (!e || Date.now() - e.at > FRESH_MS) void run(); } };
    document.addEventListener("visibilitychange", onFocus);
    return () => document.removeEventListener("visibilitychange", onFocus);
  }, [key, run]);

  return {
    data: entry?.data as T | undefined,
    error: entry?.error,
    /** True only while there is nothing to show yet. */
    loading: !!key && entry?.data === undefined && !entry?.error,
    /** True during any request, including background refreshes. */
    refreshing: !!entry?.promise,
    reload: run,
  };
}

/** For mutations: runs `action`, then invalidates the given cache prefixes (even on failure, so views resync). */
export async function mutate<T>(action: () => Promise<T>, ...prefixes: string[]): Promise<T> {
  try { return await action(); } finally { invalidate(...prefixes); }
}

export function useMutation() {
  const [pending, setPending] = useState(false);
  const run = useCallback(async <T,>(action: () => Promise<T>, ...prefixes: string[]) => {
    setPending(true);
    try { return await mutate(action, ...prefixes); } finally { setPending(false); }
  }, []);
  return { pending, run };
}
