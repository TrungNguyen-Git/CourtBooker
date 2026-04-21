-- SQL Schema for Supabase (Sports Pitch Management)
-- HƯỚNG DẪN: Copy toàn bộ nội dung file này và dán vào SQL Editor trong Supabase Dashboard, sau đó nhấn "Run".

-- 1. Xóa bảng cũ nếu tồn tại (để reset)
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS booking_holds CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS pricing_rules CASCADE;
DROP TABLE IF EXISTS pitches CASCADE;
DROP TABLE IF EXISTS pitch_categories CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- 2. Tạo bảng Profiles & Roles
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  phone TEXT UNIQUE,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tạo bảng Venues & Pitch Information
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

-- 4. Tạo bảng Pricing Rules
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

-- 5. Tạo bảng Bookings & Reservations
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

-- 6. Tạo bảng Holding Table (Automatic release after 3 mins)
CREATE TABLE booking_holds (
  id SERIAL PRIMARY KEY,
  pitch_id UUID REFERENCES pitches(id),
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '3 minutes'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Tạo bảng POS: Orders & Services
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

-- 8. Tạo bảng Audit Logs (Anti-fraud)
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  staff_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL, -- 'ADD_SERVICE', 'CANCEL_BOOKING', 'CHECK_IN'
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. Indices for Performance
CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_holds_expiry ON booking_holds(expires_at);

-- 10. Supabase RLS (Row Level Security)
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Only admins can view audit logs" ON audit_logs FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND role = 'admin'));

-- 11. BƠM DỮ LIỆU MẪU (SEED DATA)
INSERT INTO pitch_categories (id, name, capacity, base_price)
VALUES 
  (1, 'Sân 5 Người', 10, 250000),
  (2, 'Sân 7 Người', 14, 450000),
  (3, 'Sân 11 Người', 22, 900000)
ON CONFLICT (id) DO NOTHING;

INSERT INTO pitches (name, category_id, status)
VALUES 
  ('Sân 5 - VIP 1 (Quận 7)', 1, 'available'),
  ('Sân 5 - B2 (Bình Thạnh)', 1, 'available'),
  ('Sân 7 - A1 (Thủ Đức)', 2, 'available'),
  ('Sân 7 - C3 (Gò Vấp)', 2, 'maintenance'),
  ('Sân 11 - Pro (Quận 2)', 3, 'available')
ON CONFLICT DO NOTHING;

-- Thêm một vài dịch vụ mẫu
INSERT INTO services (name, unit_price)
VALUES 
  ('Nước suối 500ml', 10000),
  ('Revive 500ml', 15000),
  ('Thuê áo tập (bộ)', 20000),
  ('Thuê giày bóng đá', 30000)
ON CONFLICT DO NOTHING;
