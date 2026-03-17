import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { logger } from '@utils/logger';

interface LocationCoords {
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
}

interface Options {
  watch?: boolean;
  distanceInterval?: number; // meters
  timeInterval?: number; // ms
}

export function useLocation(options: Options = {}) {
  const { watch = false, distanceInterval = 50, timeInterval = 15000 } = options;
  const [location, setLocation] = useState<LocationCoords | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const watchRef = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission de localisation refusée');
        return;
      }
      setHasPermission(true);

      if (watch) {
        watchRef.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            distanceInterval,
            timeInterval,
          },
          (loc) => {
            setLocation({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
              heading: loc.coords.heading ?? undefined,
              speed: loc.coords.speed ?? undefined,
            });
          }
        );
      } else {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          heading: loc.coords.heading ?? undefined,
          speed: loc.coords.speed ?? undefined,
        });
      }
    })().catch((err) => {
      logger.error('Location error', err);
      setError('Erreur de localisation');
    });

    return () => {
      watchRef.current?.remove();
    };
  }, [watch, distanceInterval, timeInterval]);

  return { location, error, hasPermission };
}
