import { useCallback, useEffect, useRef } from 'react';
import { BusService } from '@services/bus.service';
import { useBusesStore } from '@stores/buses.store';
import { wsService } from '@services/websocket.service';
import { OfflineCacheService } from '@services/offline-cache.service';

const POLL_INTERVAL = 30000;

export function useActiveBuses(lineId?: string) {
  const setBuses = useBusesStore((s) => s.setBuses);
  const setLoading = useBusesStore((s) => s.setLoading);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  // Stable reference so setInterval always calls the latest version
  const fetchBuses = useCallback(async () => {
    try {
      const buses = await BusService.getActive();
      setBuses(buses);
      // Cache for offline use (fire-and-forget)
      OfflineCacheService.saveBuses(buses);
    } catch {
      // Silently fail — keep showing cached data
    }
  }, [setBuses]);

  useEffect(() => {
    setLoading(true);
    fetchBuses().finally(() => setLoading(false));

    // WebSocket subscription
    if (lineId) wsService.subscribeToLine(lineId);

    // Polling fallback
    intervalRef.current = setInterval(fetchBuses, POLL_INTERVAL);

    return () => {
      clearInterval(intervalRef.current);
      if (lineId) wsService.unsubscribeFromLine(lineId);
    };
  }, [lineId, fetchBuses, setLoading]);

  return { refetch: fetchBuses };
}
