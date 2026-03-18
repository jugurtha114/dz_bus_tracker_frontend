export type DriverStatus = 'pending_approval' | 'approved' | 'rejected' | 'suspended';

export interface Driver {
  id: string;
  user: string;
  user_details?: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone_number?: string;
    avatar?: string;
  };
  full_name?: string;
  phone_number?: string;
  driver_license_number?: string;
  id_card_number?: string;
  id_card_photo?: string;
  driver_license_photo?: string;
  status: DriverStatus;
  rejection_reason?: string;
  years_of_experience?: number;
  is_active?: boolean;
  is_available?: boolean;
  rating: number;
  total_ratings?: number;
  created_at: string;
  updated_at?: string;
  // Derived / computed on frontend
  total_trips?: number;
  total_distance?: number;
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
