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

// AnomalyType values from backend
export type AnomalyType =
  | 'speed'
  | 'route'
  | 'schedule'
  | 'passengers'
  | 'gap'
  | 'bunching'
  | 'other';

export type AnomalySeverity = 'low' | 'medium' | 'high';
// status is a frontend-derived field (normalized from backend `resolved` boolean)
export type AnomalyStatus = 'open' | 'resolved';

export interface Anomaly {
  id: string;
  bus?: string;
  trip?: string;
  type: AnomalyType;
  description: string;
  severity: AnomalySeverity;
  location_latitude?: number;
  location_longitude?: number;
  resolved: boolean;        // backend field
  status: AnomalyStatus;   // normalized: resolved ? 'resolved' : 'open'
  resolved_at?: string;
  resolution_notes?: string;
  reported_by?: string;
  created_at: string;
  updated_at: string;
}
