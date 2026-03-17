export type DriverStatus = 'pending_approval' | 'approved' | 'rejected' | 'suspended';

export interface Driver {
  id: string;
  user: string;
  user_details: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    avatar?: string;
  };
  license_number: string;
  license_expiry: string;
  id_card_number: string;
  status: DriverStatus;
  rating: number;
  total_trips: number;
  total_distance: number;
  joined_date: string;
  current_bus?: string;
  rejection_reason?: string;
}

export interface DriverPerformance {
  total_trips: number;
  total_distance: number;
  average_rating: number;
  on_time_percentage: number;
  total_passengers: number;
  this_month_trips: number;
  this_month_earnings: number;
}
