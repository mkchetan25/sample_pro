import { createClient } from '@supabase/supabase-js';
import { config } from './config';
import type { 
  User, 
  Station, 
  Train, 
  Route, 
  Schedule, 
  SeatClass, 
  PricingRule, 
  Booking, 
  Passenger, 
  Payment, 
  TrainUpdate,
  TrainSearchParams,
  TrainSearchResult
} from '@/types';

// Initialize Supabase client
export const supabase = createClient(
  config.supabase.url,
  config.supabase.anonKey
);

// Database operations
export const db = {
  // User operations
  users: {
    async getById(id: string): Promise<User | null> {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },

    async getByFirebaseUid(firebaseUid: string): Promise<User | null> {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('firebase_uid', firebaseUid)
        .single();
      
      if (error) throw error;
      return data;
    },

    async create(userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> {
      const { data, error } = await supabase
        .from('users')
        .insert([userData])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },

    async update(id: string, updates: Partial<User>): Promise<User> {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
  },

  // Station operations
  stations: {
    async getAll(): Promise<Station[]> {
      const { data, error } = await supabase
        .from('stations')
        .select('*')
        .order('name');
      
      if (error) throw error;
      return data || [];
    },

    async getById(id: string): Promise<Station | null> {
      const { data, error } = await supabase
        .from('stations')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },

    async search(query: string): Promise<Station[]> {
      const { data, error } = await supabase
        .from('stations')
        .select('*')
        .or(`name.ilike.%${query}%,city.ilike.%${query}%,code.ilike.%${query}%`)
        .order('name');
      
      if (error) throw error;
      return data || [];
    },
  },

  // Train operations
  trains: {
    async getAll(): Promise<Train[]> {
      const { data, error } = await supabase
        .from('trains')
        .select('*')
        .eq('is_active', true)
        .order('name');
      
      if (error) throw error;
      return data || [];
    },

    async getById(id: string): Promise<Train | null> {
      const { data, error } = await supabase
        .from('trains')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
  },

  // Route operations
  routes: {
    async getAll(): Promise<Route[]> {
      const { data, error } = await supabase
        .from('routes')
        .select(`
          *,
          origin_station:stations!origin_station_id(*),
          destination_station:stations!destination_station_id(*)
        `)
        .eq('is_active', true);
      
      if (error) throw error;
      return data || [];
    },

    async getById(id: string): Promise<Route | null> {
      const { data, error } = await supabase
        .from('routes')
        .select(`
          *,
          origin_station:stations!origin_station_id(*),
          destination_station:stations!destination_station_id(*)
        `)
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
  },

  // Schedule operations
  schedules: {
    async getAll(): Promise<Schedule[]> {
      const { data, error } = await supabase
        .from('schedules')
        .select(`
          *,
          train:trains(*),
          route:routes(
            *,
            origin_station:stations!origin_station_id(*),
            destination_station:stations!destination_station_id(*)
          )
        `)
        .eq('is_active', true)
        .order('departure_time');
      
      if (error) throw error;
      return data || [];
    },

    async getById(id: string): Promise<Schedule | null> {
      const { data, error } = await supabase
        .from('schedules')
        .select(`
          *,
          train:trains(*),
          route:routes(
            *,
            origin_station:stations!origin_station_id(*),
            destination_station:stations!destination_station_id(*)
          )
        `)
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
  },

  // Seat class operations
  seatClasses: {
    async getAll(): Promise<SeatClass[]> {
      const { data, error } = await supabase
        .from('seat_classes')
        .select('*')
        .order('base_price_multiplier');
      
      if (error) throw error;
      return data || [];
    },
  },

  // Pricing operations
  pricing: {
    async getByRouteAndClass(routeId: string, seatClassId: string): Promise<PricingRule | null> {
      const { data, error } = await supabase
        .from('pricing_rules')
        .select(`
          *,
          route:routes(*),
          seat_class:seat_classes(*)
        `)
        .eq('route_id', routeId)
        .eq('seat_class_id', seatClassId)
        .eq('is_active', true)
        .single();
      
      if (error) throw error;
      return data;
    },
  },

  // Booking operations
  bookings: {
    async getByUserId(userId: string): Promise<Booking[]> {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          schedule:schedules(
            *,
            train:trains(*),
            route:routes(
              *,
              origin_station:stations!origin_station_id(*),
              destination_station:stations!destination_station_id(*)
            )
          ),
          seat_class:seat_classes(*),
          passengers:passengers(*),
          payment:payments(*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },

    async create(bookingData: Omit<Booking, 'id' | 'created_at' | 'updated_at'>): Promise<Booking> {
      const { data, error } = await supabase
        .from('bookings')
        .insert([bookingData])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },

    async update(id: string, updates: Partial<Booking>): Promise<Booking> {
      const { data, error } = await supabase
        .from('bookings')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },

    async cancel(id: string): Promise<Booking> {
      return this.update(id, { status: 'cancelled' });
    },
  },

  // Passenger operations
  passengers: {
    async createMany(passengersData: Omit<Passenger, 'id' | 'created_at'>[]): Promise<Passenger[]> {
      const { data, error } = await supabase
        .from('passengers')
        .insert(passengersData)
        .select();
      
      if (error) throw error;
      return data || [];
    },
  },

  // Payment operations
  payments: {
    async create(paymentData: Omit<Payment, 'id' | 'created_at' | 'updated_at'>): Promise<Payment> {
      const { data, error } = await supabase
        .from('payments')
        .insert([paymentData])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },

    async update(id: string, updates: Partial<Payment>): Promise<Payment> {
      const { data, error } = await supabase
        .from('payments')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
  },

  // Train updates operations
  trainUpdates: {
    async getByScheduleId(scheduleId: string): Promise<TrainUpdate[]> {
      const { data, error } = await supabase
        .from('train_updates')
        .select(`
          *,
          schedule:schedules(*)
        `)
        .eq('schedule_id', scheduleId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    },
  },
};

// Search functionality
export const searchTrains = async (params: TrainSearchParams): Promise<TrainSearchResult[]> => {
  // This is a complex query that would need to be implemented as a stored procedure
  // For now, we'll return a simplified version
  const { data, error } = await supabase
    .from('schedules')
    .select(`
      *,
      train:trains(*),
      route:routes(
        *,
        origin_station:stations!origin_station_id(*),
        destination_station:stations!destination_station_id(*)
      )
    `)
    .eq('is_active', true);
  
  if (error) throw error;
  
  // Filter and transform results (this should ideally be done in the database)
  return (data || []).map(schedule => ({
    schedule,
    available_seats: {
      economy: schedule.train?.economy_class_capacity || 0,
      business: schedule.train?.business_class_capacity || 0,
      first_class: schedule.train?.first_class_capacity || 0,
    },
    pricing: {
      economy: 50.00, // This should come from pricing rules
      business: 87.50,
      first_class: 125.00,
    },
    duration: schedule.route?.estimated_duration_minutes || 0,
    distance: schedule.route?.distance_km || 0,
  }));
};

export default supabase;
