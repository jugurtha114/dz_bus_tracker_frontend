// Backend choices: suspension | delay | diversion | other
export type DisruptionType =
  | 'suspension'
  | 'delay'
  | 'diversion'
  | 'other';

export type DisruptionStatus = 'active' | 'scheduled' | 'resolved';

export interface ServiceDisruption {
  id: string;
  type: DisruptionType;
  status: DisruptionStatus;
  title: string;
  description: string;
  affected_lines: string[];
  affected_stops: string[];
  starts_at: string;
  ends_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CreateDisruptionPayload {
  type: DisruptionType;
  title: string;
  description: string;
  affected_lines?: string[];
  affected_stops?: string[];
  starts_at: string;
  ends_at?: string;
}
