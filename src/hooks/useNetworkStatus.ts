import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useUIStore } from '@stores/ui.store';

export function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState(true);
  const setNetworkAvailable = useUIStore((s) => s.setNetworkAvailable);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected ?? true;
      setIsConnected(connected);
      setNetworkAvailable(connected);
    });
    return () => unsubscribe();
  }, [setNetworkAvailable]);

  return { isConnected };
}
