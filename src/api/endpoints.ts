const BASE = '/api/v1';

export const ENDPOINTS = {
  // Auth — actual backend paths
  AUTH: {
    LOGIN: `${BASE}/accounts/login/`,
    LOGOUT: `${BASE}/accounts/users/logout/`,
    REFRESH: `/api/token/refresh/`,
    REGISTER: `${BASE}/accounts/register/`,
    DRIVER_REGISTER: `${BASE}/accounts/register-driver/`,
    FORGOT_PASSWORD: `${BASE}/accounts/users/reset_password_request/`,
    RESET_PASSWORD: `${BASE}/accounts/users/reset_password_confirm/`,
    CHANGE_PASSWORD: (id: string) => `${BASE}/accounts/users/${id}/change_password/`,
    ME: `${BASE}/accounts/users/me/`,
  },

  // Users
  USERS: {
    LIST: `${BASE}/accounts/users/`,
    DETAIL: (id: string) => `${BASE}/accounts/users/${id}/`,
    UPDATE_PROFILE: `${BASE}/accounts/profiles/update_me/`,
    UPLOAD_AVATAR: `${BASE}/accounts/profiles/update_me/`,
    DEVICE_TOKENS: `${BASE}/notifications/device-tokens/`,
  },

  // Buses
  BUSES: {
    LIST: `${BASE}/buses/buses/`,
    DETAIL: (id: string) => `${BASE}/buses/buses/${id}/`,
    CREATE: `${BASE}/buses/buses/`,
    UPDATE: (id: string) => `${BASE}/buses/buses/${id}/`,
    APPROVE: (id: string) => `${BASE}/buses/buses/${id}/approve/`,
    REJECT: (id: string) => `${BASE}/buses/buses/${id}/approve/`,
    UPDATE_LOCATION: (id: string) => `${BASE}/buses/buses/${id}/update_location/`,
    UPDATE_PASSENGER_COUNT: (id: string) => `${BASE}/buses/buses/${id}/update_passenger_count/`,
    PENDING: `${BASE}/buses/buses/?is_approved=false`,
    ACTIVE: `${BASE}/tracking/active-buses/`,
    MY_BUSES: `${BASE}/buses/buses/`,  // filtered by driver param in service
  },

  // Drivers
  DRIVERS: {
    LIST: `${BASE}/drivers/drivers/`,
    DETAIL: (id: string) => `${BASE}/drivers/drivers/${id}/`,
    APPROVE: (id: string) => `${BASE}/drivers/drivers/${id}/approve/`,
    REJECT: (id: string) => `${BASE}/drivers/drivers/${id}/reject/`,
    SUSPEND: (id: string) => `${BASE}/drivers/drivers/${id}/suspend/`,
    PENDING: `${BASE}/drivers/drivers/?status=pending`,
    MY_PROFILE: `${BASE}/drivers/drivers/profile/`,
    PERFORMANCE: `${BASE}/tracking/driver-performance/`,
    RATINGS: (id: string) => `${BASE}/drivers/drivers/${id}/ratings/`,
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
    ACTIVE_TRIP: `${BASE}/tracking/trips/?is_completed=false&page_size=1`,
    WAITING_REPORTS: `${BASE}/tracking/waiting-reports/`,
    WAITING_REPORT_DETAIL: (id: string) => `${BASE}/tracking/waiting-reports/${id}/`,
    VERIFY_REPORT: (id: string) => `${BASE}/tracking/waiting-reports/${id}/verify/`,
    ANOMALIES: `${BASE}/tracking/anomalies/`,
    ANOMALY_DETAIL: (id: string) => `${BASE}/tracking/anomalies/${id}/`,
    RESOLVE_ANOMALY: (id: string) => `${BASE}/tracking/anomalies/${id}/resolve/`,
  },

  // Gamification — all live in the tracking app
  // NOTE: no /me/ actions — list endpoints return user-scoped data
  GAMIFICATION: {
    REPUTATION: `${BASE}/tracking/reputation/`,
    MY_REPUTATION: `${BASE}/tracking/reputation/`,        // list filtered to current user
    CURRENCY: `${BASE}/tracking/virtual-currency/`,
    MY_CURRENCY: `${BASE}/tracking/my-currency/`,         // list filtered to current user
    TRANSACTIONS: `${BASE}/tracking/my-currency/transactions/`,
    LEADERBOARD: `${BASE}/tracking/virtual-currency/leaderboard/`,
    REWARDS: `${BASE}/tracking/premium-features/`,
    PURCHASE_REWARD: `${BASE}/tracking/premium-features/purchase/`,
  },

  // Notifications
  NOTIFICATIONS: {
    LIST: `${BASE}/notifications/notifications/`,
    DETAIL: (id: string) => `${BASE}/notifications/notifications/${id}/`,
    MARK_READ: (id: string) => `${BASE}/notifications/notifications/${id}/read/`,
    MARK_ALL_READ: `${BASE}/notifications/notifications/read-all/`,
    DEVICE_TOKENS: `${BASE}/notifications/device-tokens/`,
    PREFERENCES: `${BASE}/notifications/preferences/`,
  },

  // Disruptions — in the lines app
  DISRUPTIONS: {
    LIST: `${BASE}/lines/disruptions/`,
    DETAIL: (id: string) => `${BASE}/lines/disruptions/${id}/`,
    CREATE: `${BASE}/lines/disruptions/`,
    UPDATE: (id: string) => `${BASE}/lines/disruptions/${id}/`,
    ACTIVE: `${BASE}/lines/disruptions/?is_active=true`,
  },

  // Schedules
  SCHEDULES: {
    LIST: `${BASE}/lines/schedules/`,
    DETAIL: (id: string) => `${BASE}/lines/schedules/${id}/`,
    CREATE: `${BASE}/lines/schedules/`,
    BY_LINE: (lineId: string) => `${BASE}/lines/schedules/?line_id=${lineId}`,
  },

  // Analytics (Admin)
  ANALYTICS: {
    DASHBOARD: `${BASE}/admin/stats/ridership/`,
    TRIPS: `${BASE}/admin/stats/ridership/`,
    PASSENGERS: `${BASE}/admin/stats/ridership/`,
    BUSES: `${BASE}/admin/stats/lines/`,
    REVENUE: `${BASE}/admin/stats/stops/busiest/`,
  },
} as const;

export const WS_BASE = 'ws://192.168.114.253:8007/ws';
export const API_BASE_URL = 'http://192.168.114.253:8007';
