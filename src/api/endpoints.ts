const BASE = '/api/v1';

export const ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: `${BASE}/accounts/auth/login/`,
    LOGOUT: `${BASE}/accounts/auth/logout/`,
    REFRESH: `${BASE}/accounts/auth/token/refresh/`,
    REGISTER: `${BASE}/accounts/auth/register/`,
    DRIVER_REGISTER: `${BASE}/accounts/auth/driver-register/`,
    FORGOT_PASSWORD: `${BASE}/accounts/auth/forgot-password/`,
    RESET_PASSWORD: `${BASE}/accounts/auth/reset-password/`,
    CHANGE_PASSWORD: `${BASE}/accounts/auth/change-password/`,
    ME: `${BASE}/accounts/auth/me/`,
  },

  // Users
  USERS: {
    LIST: `${BASE}/accounts/users/`,
    DETAIL: (id: string) => `${BASE}/accounts/users/${id}/`,
    UPDATE_PROFILE: `${BASE}/accounts/users/me/`,
    UPLOAD_AVATAR: `${BASE}/accounts/users/me/avatar/`,
    DEVICE_TOKENS: `${BASE}/accounts/device-tokens/`,
  },

  // Buses
  BUSES: {
    LIST: `${BASE}/buses/buses/`,
    DETAIL: (id: string) => `${BASE}/buses/buses/${id}/`,
    CREATE: `${BASE}/buses/buses/`,
    UPDATE: (id: string) => `${BASE}/buses/buses/${id}/`,
    APPROVE: (id: string) => `${BASE}/buses/buses/${id}/approve/`,
    REJECT: (id: string) => `${BASE}/buses/buses/${id}/reject/`,
    UPDATE_LOCATION: (id: string) => `${BASE}/buses/buses/${id}/update_location/`,
    PENDING: `${BASE}/buses/buses/pending/`,
    ACTIVE: `${BASE}/buses/buses/active/`,
    MY_BUSES: `${BASE}/buses/buses/my_buses/`,
  },

  // Drivers
  DRIVERS: {
    LIST: `${BASE}/drivers/drivers/`,
    DETAIL: (id: string) => `${BASE}/drivers/drivers/${id}/`,
    APPROVE: (id: string) => `${BASE}/drivers/drivers/${id}/approve/`,
    REJECT: (id: string) => `${BASE}/drivers/drivers/${id}/reject/`,
    SUSPEND: (id: string) => `${BASE}/drivers/drivers/${id}/suspend/`,
    PENDING: `${BASE}/drivers/drivers/pending/`,
    MY_PROFILE: `${BASE}/drivers/drivers/my_profile/`,
    PERFORMANCE: `${BASE}/drivers/drivers/performance/`,
    RATINGS: `${BASE}/drivers/ratings/`,
  },

  // Lines
  LINES: {
    LIST: `${BASE}/lines/lines/`,
    DETAIL: (id: string) => `${BASE}/lines/lines/${id}/`,
    CREATE: `${BASE}/lines/lines/`,
    UPDATE: (id: string) => `${BASE}/lines/lines/${id}/`,
    DELETE: (id: string) => `${BASE}/lines/lines/${id}/`,
    ACTIVE_BUSES: (id: string) => `${BASE}/lines/lines/${id}/active_buses/`,
  },

  // Stops
  STOPS: {
    LIST: `${BASE}/lines/stops/`,
    DETAIL: (id: string) => `${BASE}/lines/stops/${id}/`,
    CREATE: `${BASE}/lines/stops/`,
    UPDATE: (id: string) => `${BASE}/lines/stops/${id}/`,
    NEARBY: `${BASE}/lines/stops/nearby/`,
    BUSES_AT_STOP: (id: string) => `${BASE}/lines/stops/${id}/buses/`,
  },

  // Tracking
  TRACKING: {
    TRIPS: `${BASE}/tracking/trips/`,
    TRIP_DETAIL: (id: string) => `${BASE}/tracking/trips/${id}/`,
    START_TRIP: `${BASE}/tracking/trips/start/`,
    END_TRIP: (id: string) => `${BASE}/tracking/trips/${id}/end/`,
    ACTIVE_TRIP: `${BASE}/tracking/trips/active/`,
    WAITING_REPORTS: `${BASE}/tracking/waiting-reports/`,
    WAITING_REPORT_DETAIL: (id: string) => `${BASE}/tracking/waiting-reports/${id}/`,
    VERIFY_REPORT: (id: string) => `${BASE}/tracking/waiting-reports/${id}/verify/`,
    ANOMALIES: `${BASE}/tracking/anomalies/`,
    ANOMALY_DETAIL: (id: string) => `${BASE}/tracking/anomalies/${id}/`,
    RESOLVE_ANOMALY: (id: string) => `${BASE}/tracking/anomalies/${id}/resolve/`,
  },

  // Gamification
  GAMIFICATION: {
    REPUTATION: `${BASE}/gamification/reputation/`,
    MY_REPUTATION: `${BASE}/gamification/reputation/me/`,
    CURRENCY: `${BASE}/gamification/currency/`,
    MY_CURRENCY: `${BASE}/gamification/currency/me/`,
    TRANSACTIONS: `${BASE}/gamification/transactions/`,
    LEADERBOARD: `${BASE}/gamification/leaderboard/`,
    REWARDS: `${BASE}/gamification/rewards/`,
    REDEEM_REWARD: (id: string) => `${BASE}/gamification/rewards/${id}/redeem/`,
  },

  // Notifications
  NOTIFICATIONS: {
    LIST: `${BASE}/notifications/`,
    DETAIL: (id: string) => `${BASE}/notifications/${id}/`,
    MARK_READ: (id: string) => `${BASE}/notifications/${id}/read/`,
    MARK_ALL_READ: `${BASE}/notifications/read-all/`,
    DEVICE_TOKENS: `${BASE}/notifications/device-tokens/`,
    PREFERENCES: `${BASE}/notifications/preferences/`,
  },

  // Disruptions
  DISRUPTIONS: {
    LIST: `${BASE}/tracking/disruptions/`,
    DETAIL: (id: string) => `${BASE}/tracking/disruptions/${id}/`,
    CREATE: `${BASE}/tracking/disruptions/`,
    UPDATE: (id: string) => `${BASE}/tracking/disruptions/${id}/`,
    ACTIVE: `${BASE}/tracking/disruptions/active/`,
  },

  // Schedules
  SCHEDULES: {
    LIST: `${BASE}/lines/schedules/`,
    DETAIL: (id: string) => `${BASE}/lines/schedules/${id}/`,
    CREATE: `${BASE}/lines/schedules/`,
    BY_LINE: (lineId: string) => `${BASE}/lines/schedules/?line=${lineId}`,
  },

  // Analytics (Admin)
  ANALYTICS: {
    DASHBOARD: `${BASE}/analytics/dashboard/`,
    TRIPS: `${BASE}/analytics/trips/`,
    PASSENGERS: `${BASE}/analytics/passengers/`,
    BUSES: `${BASE}/analytics/buses/`,
    REVENUE: `${BASE}/analytics/revenue/`,
  },
} as const;

export const WS_BASE = 'ws://192.168.114.253:8007/ws';
export const API_BASE_URL = 'http://192.168.114.253:8007';
