export interface WaitingReport {
  id: string;
  stop: string;
  stop_details?: {
    id: string;
    name: string;
  };
  bus?: string;
  line?: string;
  reporter: string;
  reporter_details?: {
    id: string;
    full_name: string;
    reputation_level: string;
  };
  reported_count: number;
  confidence_level?: 'low' | 'medium' | 'high';
  confidence_score?: number;
  is_verified: boolean;
  verification_status: 'pending' | 'correct' | 'incorrect' | 'partially_correct';
  verified_by?: string;
  actual_count?: number;
  verified_at?: string;
  reporter_latitude?: number;
  reporter_longitude?: number;
  created_at: string;
  updated_at: string;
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
