import { useCallback, useEffect, useRef, useState } from "react";

const cacheStore = new Map();
const inflightStore = new Map();
const listeners = new Set();

function notify(key) {
  listeners.forEach((fn) => fn(key));
}

export function invalidatePortalQueries(prefix = "") {
  for (const k of Array.from(cacheStore.keys())) {
    if (!prefix || k.startsWith(prefix)) {
      cacheStore.delete(k);
    }
  }
  notify(prefix);
}

export function usePortalQuery(key, fetcher, options = {}) {
  const {
    staleTime = 30000,
    enabled = true,
    refetchInterval = 0,
    initialData = undefined,
  } = options;

  const serializedKey = Array.isArray(key) ? JSON.stringify(key) : String(key);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const cached = cacheStore.get(serializedKey);
  const [data, setData] = useState(cached ? cached.data : initialData);
  const [loading, setLoading] = useState(!cached && enabled);
  const [error, setError] = useState(null);

  const runFetch = useCallback(
    async (force = false) => {
      if (!enabled) return undefined;
      const entry = cacheStore.get(serializedKey);
      if (!force && entry && Date.now() - entry.updatedAt < staleTime) {
        setData(entry.data);
        setLoading(false);
        return entry.data;
      }

      if (!entry) setLoading(true);
      setError(null);

      try {
        let promise = inflightStore.get(serializedKey);
        if (!promise || force) {
          promise = Promise.resolve().then(() => fetcherRef.current());
          inflightStore.set(serializedKey, promise);
        }
        const result = await promise;
        cacheStore.set(serializedKey, { data: result, updatedAt: Date.now() });
        setData(result);
        setLoading(false);
        return result;
      } catch (err) {
        setError(err);
        setLoading(false);
        throw err;
      } finally {
        inflightStore.delete(serializedKey);
      }
    },
    [enabled, serializedKey, staleTime]
  );

  useEffect(() => {
    if (!enabled) return;
    runFetch(false).catch(() => {});
  }, [enabled, runFetch]);

  useEffect(() => {
    const handler = (prefix) => {
      if (!prefix || serializedKey.startsWith(prefix)) {
        runFetch(true).catch(() => {});
      }
    };
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, [serializedKey, runFetch]);

  useEffect(() => {
    if (!enabled || !refetchInterval) return undefined;
    const timer = setInterval(() => {
      if (typeof document === "undefined" || document.visibilityState === "visible") {
        runFetch(true).catch(() => {});
      }
    }, refetchInterval);
    return () => clearInterval(timer);
  }, [enabled, refetchInterval, runFetch]);

  return {
    data,
    loading,
    error,
    refetch: () => runFetch(true),
  };
}

