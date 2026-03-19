import { WS_BASE } from '@api/endpoints';
import { Storage, StorageKeys } from '@utils/storage';
import { logger } from '@utils/logger';
import { useBusesStore } from '@stores/buses.store';
import { useNotificationsStore } from '@stores/notifications.store';
import { useGamificationStore } from '@stores/gamification.store';
import { useTrackingStore } from '@stores/tracking.store';
import type { BusLocation } from '@app-types/bus.types';
import type { Notification } from '@app-types/notification.types';
import type { Trip } from '@app-types/trip.types';

// Raw message from the server — fields vary by type
type WSRawMessage = Record<string, unknown> & { type: string };

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private isIntentionalClose = false;
  private subscribedLines: Set<string> = new Set();

  async connect(): Promise<void> {
    const token = await Storage.get(StorageKeys.ACCESS_TOKEN);
    if (!token) {
      logger.warn('[WS] No token — skipping connection');
      return;
    }

    if (this.ws?.readyState === WebSocket.OPEN || this.ws?.readyState === WebSocket.CONNECTING) return;

    this.isIntentionalClose = false;
    const url = `${WS_BASE}?token=${token}`;
    logger.ws('Connecting to', url);

    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      logger.ws('Connected');
      this.reconnectAttempts = 0;
      this.startHeartbeat();
      // Re-subscribe to lines after reconnect
      this.subscribedLines.forEach((lineId) => this.subscribeToLine(lineId));
    };

    this.ws.onmessage = (event) => {
      try {
        const msg: WSRawMessage = JSON.parse(event.data);
        this.handleMessage(msg);
      } catch {
        logger.warn('[WS] Invalid message', event.data);
      }
    };

    this.ws.onclose = () => {
      logger.ws('Disconnected');
      this.stopHeartbeat();
      if (!this.isIntentionalClose) this.scheduleReconnect();
    };

    this.ws.onerror = (err) => {
      logger.error('[WS] Error', err);
    };
  }

  disconnect(): void {
    this.isIntentionalClose = true;
    this.subscribedLines.clear();
    this.stopHeartbeat();
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.ws?.close();
    this.ws = null;
  }

  subscribeToLine(lineId: string): void {
    this.subscribedLines.add(lineId);
    this.send({ type: 'subscribe_to_line', line_id: lineId });
  }

  unsubscribeFromLine(lineId: string): void {
    this.subscribedLines.delete(lineId);
    this.send({ type: 'unsubscribe_from_line', line_id: lineId });
  }

  sendLocation(data: {
    bus_id: string;
    latitude: number;
    longitude: number;
    heading?: number;
    speed?: number;
  }): void {
    this.send({ type: 'location_update', ...data });
  }

  private send(data: Record<string, unknown>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  private handleMessage(msg: WSRawMessage): void {
    switch (msg.type) {
      case 'bus_location_update': {
        // Backend sends: { type, bus_id, location: { latitude, longitude, speed, heading, ... }, timestamp }
        const loc = msg.location as Record<string, unknown> | undefined;
        if (!loc || typeof msg.bus_id !== 'string') break;
        const busLocation: BusLocation = {
          bus_id: msg.bus_id,
          latitude: loc.latitude as number,
          longitude: loc.longitude as number,
          heading: loc.heading as number | undefined,
          speed: loc.speed as number | undefined,
          passenger_count: loc.passenger_count as number | undefined,
          timestamp: msg.timestamp as string,
        };
        useBusesStore.getState().updateBusLocation(busLocation);
        break;
      }

      case 'notification':
      case 'user_notification': {
        // Backend sends: { type, notification_id?, title, message, notification_type?, data?, timestamp }
        // Map to Notification shape expected by the store
        const notif: Notification = {
          id: (msg.notification_id as string | undefined) ?? String(Date.now()),
          user: '',
          notification_type: (msg.notification_type as Notification['notification_type'] | undefined) ?? 'system',
          title: msg.title as string,
          message: (msg.message as string | undefined) ?? '',
          is_read: false,
          data: msg.data as Record<string, unknown> | undefined,
          created_at: (msg.timestamp as string | undefined) ?? new Date().toISOString(),
        };
        useNotificationsStore.getState().addNotification(notif);
        break;
      }

      case 'gamification_update': {
        // Backend sends: { type, delta, new_balance?, reason?, timestamp }
        const delta = msg.delta as number | undefined;
        if (typeof delta === 'number') {
          useGamificationStore.getState().updateBalance(delta);
        }
        break;
      }

      case 'trip_update': {
        // Backend sends: { type, trip: {...}, timestamp }
        const trip = msg.trip as Trip | undefined;
        if (trip) useTrackingStore.getState().setActiveTrip(trip);
        break;
      }

      case 'connection_established':
      case 'subscription_confirmed':
      case 'unsubscription_confirmed':
      case 'heartbeat_response':
        // Control messages — no store update needed
        logger.ws('Control message', msg.type);
        break;

      default:
        logger.ws('Unhandled message type', msg.type);
    }
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      this.send({ type: 'heartbeat' });
    }, 30000);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      logger.warn('[WS] Max reconnect attempts reached');
      return;
    }
    const delay = Math.min(1000 * (this.reconnectAttempts + 1), 30000);
    logger.ws(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts + 1})`);
    this.reconnectTimeout = setTimeout(() => {
      this.reconnectAttempts++;
      this.connect();
    }, delay);
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

export const wsService = new WebSocketService();
