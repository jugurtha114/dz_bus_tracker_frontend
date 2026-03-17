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

  const load = useCallback(async (page: number, append: boolean) => {
    try {
      setError(null);
      const result = await fetchFn(page, pageSize);
      setData((prev) => append ? [...prev, ...result.results] : result.results);
      setHasMore(result.next !== null);
      pageRef.current = page;
    } catch (err: unknown) {
      setError((err as { message?: string })?.message ?? 'Erreur de chargement');
    }
  }, [fetchFn, pageSize]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await load(1, false);
    setIsRefreshing(false);
  }, [load]);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;
    setIsLoading(true);
    await load(pageRef.current + 1, true);
    setIsLoading(false);
  }, [isLoading, hasMore, load]);

  const initialLoad = useCallback(async () => {
    setIsLoading(true);
    await load(1, false);
    setIsLoading(false);
  }, [load]);

  return { data, isLoading, isRefreshing, error, hasMore, refresh, loadMore, initialLoad };
}
