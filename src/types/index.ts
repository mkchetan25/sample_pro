// Core data model types for the train booking app

export interface User {
  id: string;
  firebase_uid: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  date_of_birth?: string;
  created_at: string;
  updated_at: string;
}

export interface Station {
  id: string;
  code: string;
  name: string;
  city: string;
  state: string;
  country: string;
  latitude?: number;
  longitude?: number;
  timezone: string;
  created_at: string;
}

export interface Train {
  id: string;
  train_number: string;
  name: string;
  type: 'express' | 'local' | 'sleeper' | 'high_speed';
  total_capacity: number;
  first_class_capacity: number;
  business_class_capacity: number;
  economy_class_capacity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Route {
  id: string;
  origin_station_id: string;
  destination_station_id: string;
  distance_km?: number;
  estimated_duration_minutes: number;
  is_active: boolean;
  created_at: string;
  // Joined fields
  origin_station?: Station;
  destination_station?: Station;
}

export interface Schedule {
  id: string;
  train_id: string;
  route_id: string;
  departure_time: string;
  arrival_time: string;
  days_of_week: number[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined fields
  train?: Train;
  route?: Route;
}

export interface SeatClass {
  id: string;
  name: string;
  description?: string;
  base_price_multiplier: number;
  created_at: string;
}

export interface PricingRule {
  id: string;
  route_id: string;
  seat_class_id: string;
  base_price: number;
  peak_hour_multiplier: number;
  weekend_multiplier: number;
  holiday_multiplier: number;
  demand_multiplier_min: number;
  demand_multiplier_max: number;
  effective_from: string;
  effective_to?: string;
  created_at: string;
  // Joined fields
  route?: Route;
  seat_class?: SeatClass;
}

export interface Booking {
  id: string;
  user_id: string;
  schedule_id: string;
  seat_class_id: string;
  passenger_count: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  booking_reference: string;
  departure_date: string;
  created_at: string;
  updated_at: string;
  // Joined fields
  user?: User;
  schedule?: Schedule;
  seat_class?: SeatClass;
  passengers?: Passenger[];
  payment?: Payment;
}

export interface Passenger {
  id: string;
  booking_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender?: 'male' | 'female' | 'other';
  seat_number?: string;
  created_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  transaction_id?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  payment_date?: string;
  created_at: string;
  updated_at: string;
}

export interface TrainUpdate {
  id: string;
  schedule_id: string;
  update_type: 'delay' | 'cancellation' | 'platform_change' | 'status_update';
  message: string;
  delay_minutes?: number;
  new_departure_time?: string;
  new_arrival_time?: string;
  new_platform?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined fields
  schedule?: Schedule;
}

// Search and filter types
export interface TrainSearchParams {
  origin_station_id: string;
  destination_station_id: string;
  departure_date: string;
  passenger_count?: number;
  seat_class_id?: string;
  max_price?: number;
  departure_time_from?: string;
  departure_time_to?: string;
}

export interface TrainSearchResult {
  schedule: Schedule;
  available_seats: {
    economy: number;
    business: number;
    first_class: number;
  };
  pricing: {
    economy: number;
    business: number;
    first_class: number;
  };
  duration: number;
  distance: number;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirm_password: string;
  first_name: string;
  last_name: string;
  phone?: string;
  date_of_birth?: string;
}

export interface PassengerForm {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender?: 'male' | 'female' | 'other';
}

export interface BookingForm {
  schedule_id: string;
  seat_class_id: string;
  passenger_count: number;
  departure_date: string;
  passengers: PassengerForm[];
}

// Real-time types
export interface WebSocketMessage {
  type: 'train_update' | 'booking_confirmation' | 'payment_status' | 'system_notification';
  data: any;
  timestamp: string;
}

// UI state types
export interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface BookingState {
  currentBooking: Partial<BookingForm> | null;
  searchResults: TrainSearchResult[];
  selectedSchedule: Schedule | null;
  isSearching: boolean;
  searchError: string | null;
}

// Utility types
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}
