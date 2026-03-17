import { useCallback } from 'react';
import { OfflineCacheService } from '@services/offline-cache.service';
import type { Bus } from '@app-types/bus.types';
import type { Line } from '@app-types/line.types';
import type { Stop } from '@app-types/stop.types';

/**
 * Returns fire-and-forget cache writers to be called after successful fetches.
 * Usage: const { cacheBuses } = useOfflineCache();
 *        const buses = await BusService.listActive(); cacheBuses(buses);
 */
export function useOfflineCache() {
  const cacheBuses = useCallback((buses: Bus[]) => {
    OfflineCacheService.saveBuses(buses);
  }, []);

  const cacheLines = useCallback((lines: Line[]) => {
    OfflineCacheService.saveLines(lines);
  }, []);

  const cacheStops = useCallback((stops: Stop[]) => {
    OfflineCacheService.saveStops(stops);
  }, []);

  return { cacheBuses, cacheLines, cacheStops };
}
