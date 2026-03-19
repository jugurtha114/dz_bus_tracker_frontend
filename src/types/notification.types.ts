export type NotificationType =
  | 'trip_update'
  | 'driver_approved'
  | 'driver_rejected'
  | 'bus_approved'
  | 'bus_rejected'
  | 'disruption'
  | 'reward'
  | 'system'
  | 'waiting_verified';

export interface Notification {
  id: string;
  user: string;
  notification_type: NotificationType;
  title: string;
  message: string;
  channel?: string;
  is_read: boolean;
  read_at?: string;
  data?: Record<string, unknown>;
  created_at: string;
  updated_at?: string;
}

export interface DeviceToken {
  token: string;
  platform: 'ios' | 'android' | 'web';
}
