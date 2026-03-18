import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { ReputationScore, VirtualCurrency, CurrencyTransaction, LeaderboardEntry, Reward } from '@app-types/gamification.types';

const DEFAULT_REPUTATION: ReputationScore = {
  id: '', user: '', level: 'bronze', points: 0,
  total_reports: 0, verified_reports: 0, accuracy_rate: 0, multiplier: 1,
  created_at: '', updated_at: '',
};

const DEFAULT_CURRENCY: VirtualCurrency = {
  id: '', user: '', balance: 0, total_earned: 0, total_spent: 0, updated_at: '',
};

export const GamificationService = {
  async getMyReputation(): Promise<ReputationScore> {
    const { data } = await apiClient.get(ENDPOINTS.GAMIFICATION.MY_REPUTATION);
    // list endpoint — return first item or default
    const raw = Array.isArray(data) ? data[0] : (data?.results?.[0] ?? data);
    if (!raw || !raw.id) return DEFAULT_REPUTATION;
    // Backend uses reputation_level, trust_multiplier, correct_reports, accuracy_rate (0-100)
    // Frontend type uses level, multiplier, verified_reports, accuracy_rate (0-1)
    const correctReports = Number(raw.correct_reports ?? 0);
    return {
      id: raw.id,
      user: raw.user,
      level: (raw.reputation_level ?? 'bronze') as import('@app-types/gamification.types').ReputationLevel,
      points: Math.round(correctReports * 10), // approx: each verified report = 10 pts
      total_reports: Number(raw.total_reports ?? 0),
      verified_reports: Math.round(correctReports),
      accuracy_rate: Number(raw.accuracy_rate ?? 0) / 100, // backend 0-100 → frontend 0-1
      multiplier: Number(raw.trust_multiplier ?? 1),
      created_at: raw.created_at ?? '',
      updated_at: raw.updated_at ?? '',
    };
  },

  async getMyCurrency(): Promise<VirtualCurrency> {
    const { data } = await apiClient.get(ENDPOINTS.GAMIFICATION.MY_CURRENCY);
    // list endpoint — return first item or default
    const raw = Array.isArray(data) ? data[0] : (data?.results?.[0] ?? data);
    if (!raw || !raw.id) return DEFAULT_CURRENCY;
    // Backend uses lifetime_earned / lifetime_spent; frontend type uses total_earned / total_spent
    return {
      id: raw.id,
      user: raw.user,
      balance: Number(raw.balance ?? 0),
      total_earned: Number(raw.lifetime_earned ?? 0),
      total_spent: Number(raw.lifetime_spent ?? 0),
      updated_at: raw.updated_at ?? '',
    };
  },

  async getTransactions(params?: Record<string, unknown>): Promise<PaginatedResponse<CurrencyTransaction>> {
    const { data } = await apiClient.get(ENDPOINTS.GAMIFICATION.TRANSACTIONS, { params });
    return data;
  },

  async getLeaderboard(period?: 'weekly' | 'monthly' | 'all_time'): Promise<LeaderboardEntry[]> {
    const { data } = await apiClient.get(ENDPOINTS.GAMIFICATION.LEADERBOARD, { params: period ? { period } : {} });
    // Backend wraps in {period, leaderboard: [...]} — unwrap and normalise field names
    const entries: Array<Record<string, unknown>> = Array.isArray(data) ? data : (data.leaderboard ?? []);
    return entries.map((item) => ({
      rank: item.rank as number,
      user_id: (item.user_id ?? item.id ?? '') as string,
      user_name: (item.user_name ?? item.username ?? 'Utilisateur') as string,
      avatar: (item.avatar ?? undefined) as string | undefined,
      level: (item.reputation_level ?? item.level ?? 'bronze') as import('@app-types/gamification.types').ReputationLevel,
      points: (item.current_balance ?? item.total_earned ?? item.points ?? 0) as number,
      reports_count: (item.reports_count ?? item.total_reports ?? 0) as number,
    }));
  },

  async getRewards(): Promise<Reward[]> {
    const { data } = await apiClient.get(ENDPOINTS.GAMIFICATION.REWARDS);
    return Array.isArray(data) ? data : (data?.results ?? []);
  },

  async redeemReward(id: string): Promise<{ message: string; expires_at: string }> {
    const { data } = await apiClient.post(ENDPOINTS.GAMIFICATION.PURCHASE_REWARD, { feature_id: id });
    return data;
  },
};
