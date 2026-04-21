-- SQL Schema for Supabase (Sports Pitch Management)

-- 1. Profiles & Roles
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  phone TEXT UNIQUE,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Venues & Pitch Information
CREATE TABLE pitch_categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL, -- Sân 5, Sân 7, Sân 11
  capacity INTEGER,
  base_price DECIMAL(10, 2) NOT NULL DEFAULT 0, -- Giá cơ bản của loại sân (VD: 200,000)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE pitches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL, -- Sân A1, Sân B2...
  category_id INTEGER REFERENCES pitch_categories(id),
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'maintenance', 'closed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Pricing Rules (Multipliers for Weekend, Golden Hour, etc.)
CREATE TABLE pricing_rules (
  id SERIAL PRIMARY KEY,
  category_id INTEGER REFERENCES pitch_categories(id),
  rule_type TEXT CHECK (rule_type IN ('time_slot_markup', 'weekend_markup', 'holiday_markup')),
  start_time TIME,             -- Dành cho time_slot_markup (Ví dụ: 17:00)
  end_time TIME,               -- Dành cho time_slot_markup (Ví dụ: 20:00)
  multiplier DECIMAL(4, 2),    -- Hệ số nhân (Ví dụ 1.25 = +25%)
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Bookings & Reservations
CREATE TABLE bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES profiles(id),
  pitch_id UUID REFERENCES pitches(id),
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  total_price DECIMAL(10, 2),
  deposit_paid BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'held', 'confirmed', 'check_in', 'completed', 'cancelled')),
  qr_code TEXT, -- Mã QR check-in
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Holding Table (Automatic release after 3 mins)
CREATE TABLE booking_holds (
  id SERIAL PRIMARY KEY,
  pitch_id UUID REFERENCES pitches(id),
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '3 minutes'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. POS: Orders & Services
CREATE TABLE services (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL, -- Nước lọc, Thuê áo tập...
  unit_price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID REFERENCES bookings(id),
  service_id INTEGER REFERENCES services(id),
  quantity INTEGER DEFAULT 1,
  total_item_price DECIMAL(10, 2),
  added_by UUID REFERENCES profiles(id), -- Nhân viên thêm dịch vụ
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Audit Logs (Anti-fraud)
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  staff_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL, -- 'ADD_SERVICE', 'CANCEL_BOOKING', 'CHECK_IN'
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indices for Performance
CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_holds_expiry ON booking_holds(expires_at);

-- Supabase RLS (Row Level Security) - Basic Setup Example
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Only admins can view audit logs" ON audit_logs FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND role = 'admin'));
