export interface WaitingReport {
  id: string;
  stop: string;
  stop_details?: {
    id: string;
    name: string;
  };
  line?: string;
  passenger: string;
  count: number;
  is_verified: boolean;
  created_at: string;
}

export interface WaitingReportPayload {
  stop: string;
  bus?: string;
  line?: string;
  reported_count: number;
  confidence_level?: 'low' | 'medium' | 'high';
  reporter_latitude?: number;
  reporter_longitude?: number;
}

export type AnomalyType =
  | 'overcrowding'
  | 'breakdown'
  | 'accident'
  | 'delay'
  | 'route_deviation'
  | 'other';

export type AnomalySeverity = 'low' | 'medium' | 'high' | 'critical';
export type AnomalyStatus = 'open' | 'investigating' | 'resolved';

export interface Anomaly {
  id: string;
  type: AnomalyType;
  severity: AnomalySeverity;
  status: AnomalyStatus;
  description: string;
  bus?: string;
  line?: string;
  stop?: string;
  reported_by: string;
  resolved_by?: string;
  created_at: string;
  resolved_at?: string;
}
