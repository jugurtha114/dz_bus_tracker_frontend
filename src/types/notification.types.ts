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
  type: NotificationType;
  title: string;
  body: string;
  is_read: boolean;
  data?: Record<string, string>;
  created_at: string;
}

export interface DeviceToken {
  token: string;
  platform: 'ios' | 'android' | 'web';
}
