export type ReputationLevel = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface ReputationScore {
  id: string;
  user: string;
  level: ReputationLevel;
  points: number;
  total_reports: number;
  verified_reports: number;
  accuracy_rate: number;
  multiplier: number;
  created_at: string;
  updated_at: string;
}

export interface VirtualCurrency {
  id: string;
  user: string;
  balance: number;
  total_earned: number;
  total_spent: number;
  updated_at: string;
}

export interface CurrencyTransaction {
  id: string;
  user: string;
  transaction_type: string;
  amount: number;           // positive = earned, negative = spent/penalty
  description: string;
  created_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  user_name: string;
  avatar?: string;
  points: number;
  level: ReputationLevel;
  reports_count: number;
}

export interface Reward {
  id: string;
  name: string;
  feature_type: string;
  description: string;
  cost_coins: number;
  duration_days: number;
  target_users: string;
  is_active: boolean;
  image?: string;
}
