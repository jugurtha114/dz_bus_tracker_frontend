import { useEffect } from 'react';
import { wsService } from '@services/websocket.service';
import { useAuthStore } from '@stores/auth.store';

export function useWebSocket() {
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (user) {
      wsService.connect();
    } else {
      wsService.disconnect();
    }
    return () => {
      // Don't disconnect on unmount for root layout — only disconnect on logout
    };
  }, [user]);

  return wsService;
}
