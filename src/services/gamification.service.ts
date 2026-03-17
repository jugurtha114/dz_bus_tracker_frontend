import apiClient from '@api/client';
import { ENDPOINTS } from '@api/endpoints';
import type { PaginatedResponse } from '@api/types';
import type { ReputationScore, VirtualCurrency, CurrencyTransaction, LeaderboardEntry, Reward } from '@app-types/gamification.types';

export const GamificationService = {
  async getMyReputation(): Promise<ReputationScore> {
    const { data } = await apiClient.get(ENDPOINTS.GAMIFICATION.MY_REPUTATION);
    return data;
  },

  async getMyCurrency(): Promise<VirtualCurrency> {
    const { data } = await apiClient.get(ENDPOINTS.GAMIFICATION.MY_CURRENCY);
    return data;
  },

  async getTransactions(params?: Record<string, unknown>): Promise<PaginatedResponse<CurrencyTransaction>> {
    const { data } = await apiClient.get(ENDPOINTS.GAMIFICATION.TRANSACTIONS, { params });
    return data;
  },

  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    const { data } = await apiClient.get(ENDPOINTS.GAMIFICATION.LEADERBOARD);
    return data;
  },

  async getRewards(): Promise<Reward[]> {
    const { data } = await apiClient.get(ENDPOINTS.GAMIFICATION.REWARDS);
    return data;
  },

  async redeemReward(id: string): Promise<{ success: boolean; new_balance: number }> {
    const { data } = await apiClient.post(ENDPOINTS.GAMIFICATION.REDEEM_REWARD(id));
    return data;
  },
};
