export type UserRole = 'passenger' | 'driver' | 'admin';
export type UserStatus = 'active' | 'inactive' | 'suspended';

export interface User {
  id: string;
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  date_joined: string;
  last_login?: string;
  is_verified: boolean;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
}

export interface DriverRegisterPayload extends RegisterPayload {
  license_number: string;              // maps to driver_license_number
  id_card_number: string;
  id_card_photo_uri?: string;          // local URI → multipart id_card_photo
  driver_license_photo_uri?: string;   // local URI → multipart driver_license_photo
  years_of_experience: number;
}
