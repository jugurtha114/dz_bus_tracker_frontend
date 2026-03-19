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

type MessageType =
  | 'bus_location_update'
  | 'trip_update'
  | 'notification'
  | 'gamification_update'
  | 'disruption_update'
  | 'waiting_count_update';

interface WSMessage {
  type: MessageType;
  data: Record<string, unknown>;
}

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
        const msg: WSMessage = JSON.parse(event.data);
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

  private handleMessage(msg: WSMessage): void {
    switch (msg.type) {
      case 'bus_location_update':
        useBusesStore.getState().updateBusLocation(msg.data as unknown as BusLocation);
        break;

      case 'notification':
        useNotificationsStore.getState().addNotification(msg.data as unknown as Notification);
        break;

      case 'gamification_update': {
        const delta = (msg.data as { delta?: number }).delta;
        if (typeof delta === 'number') {
          useGamificationStore.getState().updateBalance(delta);
        }
        break;
      }

      case 'trip_update':
        useTrackingStore.getState().setActiveTrip(msg.data as unknown as Trip);
        break;

      default:
        logger.ws('Unhandled message type', msg.type);
    }
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      this.send({ type: 'ping' });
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
