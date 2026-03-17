import { create } from 'zustand';
import type { ReputationScore, VirtualCurrency, CurrencyTransaction, LeaderboardEntry } from '@app-types/gamification.types';

interface GamificationState {
  reputation: ReputationScore | null;
  currency: VirtualCurrency | null;
  transactions: CurrencyTransaction[];
  leaderboard: LeaderboardEntry[];
  rewards: import('@app-types/gamification.types').Reward[];

  setReputation: (reputation: ReputationScore) => void;
  setCurrency: (currency: VirtualCurrency) => void;
  setTransactions: (transactions: CurrencyTransaction[]) => void;
  setLeaderboard: (leaderboard: LeaderboardEntry[]) => void;
  setRewards: (rewards: import('@app-types/gamification.types').Reward[]) => void;
  updateBalance: (delta: number) => void;
}

export const useGamificationStore = create<GamificationState>((set) => ({
  reputation: null,
  currency: null,
  transactions: [],
  leaderboard: [],
  rewards: [],

  setReputation: (reputation) => set({ reputation }),
  setCurrency: (currency) => set({ currency }),
  setTransactions: (transactions) => set({ transactions }),
  setLeaderboard: (leaderboard) => set({ leaderboard }),
  setRewards: (rewards) => set({ rewards }),
  updateBalance: (delta) =>
    set((state) =>
      state.currency
        ? { currency: { ...state.currency, balance: state.currency.balance + delta } }
        : state
    ),
}));
