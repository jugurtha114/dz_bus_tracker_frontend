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
  type: 'earned' | 'spent' | 'bonus';
  amount: number;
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
  description: string;
  cost: number;
  type: 'discount' | 'badge' | 'premium';
  is_available: boolean;
  image?: string;
}
