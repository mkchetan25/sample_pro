-- Train Booking App Database Schema
-- Run this in your Supabase SQL editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Firebase auth)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  date_of_birth DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stations table
CREATE TABLE stations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'US',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  timezone TEXT NOT NULL DEFAULT 'UTC',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trains table
CREATE TABLE trains (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  train_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('express', 'local', 'sleeper', 'high_speed')),
  total_capacity INTEGER NOT NULL,
  first_class_capacity INTEGER NOT NULL DEFAULT 0,
  business_class_capacity INTEGER NOT NULL DEFAULT 0,
  economy_class_capacity INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Routes table
CREATE TABLE routes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  origin_station_id UUID NOT NULL REFERENCES stations(id),
  destination_station_id UUID NOT NULL REFERENCES stations(id),
  distance_km DECIMAL(8, 2),
  estimated_duration_minutes INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(origin_station_id, destination_station_id)
);

-- Schedules table
CREATE TABLE schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  train_id UUID NOT NULL REFERENCES trains(id),
  route_id UUID NOT NULL REFERENCES routes(id),
  departure_time TIME NOT NULL,
  arrival_time TIME NOT NULL,
  days_of_week INTEGER[] NOT NULL, -- 0=Sunday, 1=Monday, etc.
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seat classes and pricing
CREATE TABLE seat_classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  base_price_multiplier DECIMAL(4, 2) NOT NULL DEFAULT 1.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Dynamic pricing table
CREATE TABLE pricing_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  route_id UUID NOT NULL REFERENCES routes(id),
  seat_class_id UUID NOT NULL REFERENCES seat_classes(id),
  base_price DECIMAL(8, 2) NOT NULL,
  peak_hour_multiplier DECIMAL(4, 2) NOT NULL DEFAULT 1.00,
  weekend_multiplier DECIMAL(4, 2) NOT NULL DEFAULT 1.00,
  holiday_multiplier DECIMAL(4, 2) NOT NULL DEFAULT 1.00,
  demand_multiplier_min DECIMAL(4, 2) NOT NULL DEFAULT 0.80,
  demand_multiplier_max DECIMAL(4, 2) NOT NULL DEFAULT 1.50,
  effective_from DATE NOT NULL,
  effective_to DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  schedule_id UUID NOT NULL REFERENCES schedules(id),
  seat_class_id UUID NOT NULL REFERENCES seat_classes(id),
  passenger_count INTEGER NOT NULL DEFAULT 1,
  total_amount DECIMAL(10, 2) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  booking_reference TEXT UNIQUE NOT NULL,
  departure_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Passenger details
CREATE TABLE passengers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  seat_number TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments table
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  amount DECIMAL(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  payment_method TEXT NOT NULL,
  transaction_id TEXT UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Real-time updates table
CREATE TABLE train_updates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  schedule_id UUID NOT NULL REFERENCES schedules(id),
  update_type TEXT NOT NULL CHECK (update_type IN ('delay', 'cancellation', 'platform_change', 'status_update')),
  message TEXT NOT NULL,
  delay_minutes INTEGER,
  new_departure_time TIME,
  new_arrival_time TIME,
  new_platform TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_stations_code ON stations(code);
CREATE INDEX idx_trains_number ON trains(train_number);
CREATE INDEX idx_routes_origin_dest ON routes(origin_station_id, destination_station_id);
CREATE INDEX idx_schedules_train_route ON schedules(train_id, route_id);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_schedule ON bookings(schedule_id);
CREATE INDEX idx_bookings_reference ON bookings(booking_reference);
CREATE INDEX idx_passengers_booking ON passengers(booking_id);
CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_train_updates_schedule ON train_updates(schedule_id);

-- Insert default seat classes
INSERT INTO seat_classes (name, description, base_price_multiplier) VALUES
  ('Economy', 'Standard seating with basic amenities', 1.00),
  ('Business', 'Premium seating with extra legroom and amenities', 1.75),
  ('First Class', 'Luxury seating with maximum comfort and services', 2.50);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_trains_updated_at BEFORE UPDATE ON trains
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_schedules_updated_at BEFORE UPDATE ON schedules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_train_updates_updated_at BEFORE UPDATE ON train_updates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE passengers ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Users can only see their own data
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid()::text = firebase_uid);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid()::text = firebase_uid);

-- Users can only see their own bookings
CREATE POLICY "Users can view own bookings" ON bookings
  FOR SELECT USING (user_id IN (
    SELECT id FROM users WHERE firebase_uid = auth.uid()::text
  ));

CREATE POLICY "Users can create own bookings" ON bookings
  FOR INSERT WITH CHECK (user_id IN (
    SELECT id FROM users WHERE firebase_uid = auth.uid()::text
  ));

-- Users can only see passengers for their own bookings
CREATE POLICY "Users can view own passengers" ON passengers
  FOR SELECT USING (booking_id IN (
    SELECT id FROM bookings WHERE user_id IN (
      SELECT id FROM users WHERE firebase_uid = auth.uid()::text
    )
  ));

-- Users can only see payments for their own bookings
CREATE POLICY "Users can view own payments" ON payments
  FOR SELECT USING (booking_id IN (
    SELECT id FROM bookings WHERE user_id IN (
      SELECT id FROM users WHERE firebase_uid = auth.uid()::text
    )
  ));

-- Public read access for stations, trains, routes, schedules, and pricing
ALTER TABLE stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE trains ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE seat_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE train_updates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to stations" ON stations FOR SELECT USING (true);
CREATE POLICY "Public read access to trains" ON trains FOR SELECT USING (true);
CREATE POLICY "Public read access to routes" ON routes FOR SELECT USING (true);
CREATE POLICY "Public read access to schedules" ON schedules FOR SELECT USING (true);
CREATE POLICY "Public read access to pricing" ON pricing_rules FOR SELECT USING (true);
CREATE POLICY "Public read access to seat classes" ON seat_classes FOR SELECT USING (true);
CREATE POLICY "Public read access to train updates" ON train_updates FOR SELECT USING (true);
