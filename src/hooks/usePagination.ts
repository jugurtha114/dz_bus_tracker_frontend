import { useState, useCallback, useRef } from 'react';
import type { PaginatedResponse } from '@api/types';

type FetchFn<T> = (page: number, pageSize: number) => Promise<PaginatedResponse<T>>;

interface Options {
  pageSize?: number;
}

export function usePagination<T>(fetchFn: FetchFn<T>, options: Options = {}) {
  const { pageSize = 20 } = options;
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const pageRef = useRef(1);
  // Ref-based guard prevents concurrent loadMore calls due to stale closure
  const isLoadingRef = useRef(false);
  // Monotonic counter — each refresh/initialLoad increments it so stale
  // in-flight loadMore results are discarded rather than appended to fresh data.
  const loadIdRef = useRef(0);

  const load = useCallback(async (page: number, append: boolean) => {
    const loadId = append ? loadIdRef.current : ++loadIdRef.current;
    try {
      setError(null);
      const result = await fetchFn(page, pageSize);
      // Discard stale results superseded by a newer refresh/initialLoad
      if (loadIdRef.current !== loadId) return;
      setData((prev) => append ? [...prev, ...result.results] : result.results);
      setHasMore(result.next !== null);
      pageRef.current = page;
    } catch (err: unknown) {
      if (loadIdRef.current !== loadId) return;
      setError((err as { message?: string })?.message ?? 'Erreur de chargement');
    }
  }, [fetchFn, pageSize]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await load(1, false);
    setIsRefreshing(false);
  }, [load]);

  const loadMore = useCallback(async () => {
    if (isLoadingRef.current || !hasMore) return;
    isLoadingRef.current = true;
    setIsLoading(true);
    await load(pageRef.current + 1, true);
    setIsLoading(false);
    isLoadingRef.current = false;
  }, [hasMore, load]);

  const initialLoad = useCallback(async () => {
    setIsLoading(true);
    await load(1, false);
    setIsLoading(false);
  }, [load]);

  return { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad };
}
