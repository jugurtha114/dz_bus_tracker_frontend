import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
import { logger } from '@utils/logger';
import type { Bus } from '@app-types/bus.types';
import type { Line } from '@app-types/line.types';
import type { Stop } from '@app-types/stop.types';

// expo-file-system is not available on web; cacheDirectory may also be null on some platforms
const CACHE_BASE: string | null = Platform.OS === 'web' ? null : ((FileSystem as unknown as { cacheDirectory?: string }).cacheDirectory ?? null);
const CACHE_DIR = CACHE_BASE ? CACHE_BASE + 'dz_bus_cache/' : null;

const CACHE_FILES = {
  BUSES: (CACHE_DIR ?? '') + 'buses.json',
  LINES: (CACHE_DIR ?? '') + 'lines.json',
  STOPS: (CACHE_DIR ?? '') + 'stops.json',
} as const;

// Max age before cache is considered stale (30 minutes)
const MAX_CACHE_AGE_MS = 30 * 60 * 1000;

interface CacheEnvelope<T> {
  timestamp: number;
  data: T;
}

async function ensureCacheDir(): Promise<void> {
  if (!CACHE_DIR) return;
  const info = await FileSystem.getInfoAsync(CACHE_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
  }
}

async function writeCache<T>(path: string, data: T): Promise<void> {
  if (!CACHE_DIR) return; // no-op on web
  try {
    await ensureCacheDir();
    const envelope: CacheEnvelope<T> = { timestamp: Date.now(), data };
    await FileSystem.writeAsStringAsync(path, JSON.stringify(envelope));
  } catch (err) {
    logger.warn('[Cache] Write failed:', path, err);
  }
}

async function readCache<T>(path: string): Promise<T | null> {
  if (!CACHE_DIR) return null; // no-op on web
  try {
    const info = await FileSystem.getInfoAsync(path);
    if (!info.exists) return null;

    const raw = await FileSystem.readAsStringAsync(path);
    const envelope: CacheEnvelope<T> = JSON.parse(raw);

    if (Date.now() - envelope.timestamp > MAX_CACHE_AGE_MS) {
      logger.warn('[Cache] Stale cache:', path);
      return null;
    }

    return envelope.data;
  } catch (err) {
    logger.warn('[Cache] Read failed:', path, err);
    return null;
  }
}

export const OfflineCacheService = {
  async saveBuses(buses: Bus[]): Promise<void> {
    await writeCache(CACHE_FILES.BUSES, buses);
  },

  async loadBuses(): Promise<Bus[] | null> {
    return readCache<Bus[]>(CACHE_FILES.BUSES);
  },

  async saveLines(lines: Line[]): Promise<void> {
    await writeCache(CACHE_FILES.LINES, lines);
  },

  async loadLines(): Promise<Line[] | null> {
    return readCache<Line[]>(CACHE_FILES.LINES);
  },

  async saveStops(stops: Stop[]): Promise<void> {
    await writeCache(CACHE_FILES.STOPS, stops);
  },

  async loadStops(): Promise<Stop[] | null> {
    return readCache<Stop[]>(CACHE_FILES.STOPS);
  },

  async hydrateStores(isNetworkAvailable: boolean): Promise<{
    buses: Bus[] | null;
    lines: Line[] | null;
    stops: Stop[] | null;
  }> {
    if (isNetworkAvailable) return { buses: null, lines: null, stops: null };

    logger.info('[Cache] Network unavailable — hydrating from cache');
    const [buses, lines, stops] = await Promise.all([
      OfflineCacheService.loadBuses(),
      OfflineCacheService.loadLines(),
      OfflineCacheService.loadStops(),
    ]);

    return { buses, lines, stops };
  },

  async clearAll(): Promise<void> {
    if (!CACHE_DIR) return;
    try {
      await FileSystem.deleteAsync(CACHE_DIR, { idempotent: true });
    } catch (err) {
      logger.warn('[Cache] Clear failed:', err);
    }
  },
};
