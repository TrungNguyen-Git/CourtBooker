-- SUPABASE ENTERPRISE FULL RESET & SETUP (V3 - FINAL UUID FIX)
-- HƯỚNG DẪN: Copy toàn bộ nội dung file này và dán vào SQL Editor của Supabase.

-- 1. Reset Schema
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

-- 2. Cấp quyền cơ bản
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO anon;
GRANT ALL ON SCHEMA public TO authenticated;
GRANT ALL ON SCHEMA public TO service_role;

-- 3. Tạo bảng Profiles (Người dùng)
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT,
  phone TEXT UNIQUE,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Tạo bảng Venues (Cụm sân bóng)
CREATE TABLE venues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  district TEXT NOT NULL,
  image_url TEXT,
  description TEXT,
  amenities TEXT[] DEFAULT '{}',
  rating DECIMAL(3, 1) DEFAULT 4.5,
  review_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Tạo bảng Pitch Categories (Loại sân)
CREATE TABLE pitch_categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  capacity INTEGER,
  base_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Tạo bảng Pitches (Sân con cụ thể)
CREATE TABLE pitches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  category_id INTEGER REFERENCES pitch_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'maintenance', 'closed')),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Tạo bảng Pricing Rules (Giá linh hoạt)
CREATE TABLE pricing_rules (
  id SERIAL PRIMARY KEY,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  category_id INTEGER REFERENCES pitch_categories(id),
  rule_type TEXT CHECK (rule_type IN ('time_slot_markup', 'weekend_markup', 'holiday_markup')),
  start_time TIME,
  end_time TIME,
  multiplier DECIMAL(4, 2) DEFAULT 1.0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. Tạo bảng Bookings
CREATE TABLE bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES profiles(id),
  pitch_id UUID REFERENCES pitches(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  total_price DECIMAL(10, 2),
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'held', 'confirmed', 'check_in', 'completed', 'cancelled')),
  deposit_paid BOOLEAN DEFAULT TRUE,
  qr_code TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. Tạo bảng Booking Holds (Khóa 3 phút)
CREATE TABLE booking_holds (
  id SERIAL PRIMARY KEY,
  pitch_id UUID REFERENCES pitches(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '3 minutes'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. Phân hệ POS: Services & Orders
CREATE TABLE services (
  id SERIAL PRIMARY KEY,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  category TEXT DEFAULT 'beverage',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID REFERENCES bookings(id),
  service_id INTEGER REFERENCES services(id),
  quantity INTEGER DEFAULT 1,
  total_item_price DECIMAL(10, 2),
  added_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 11. Phân hệ Đánh giá & Phản hồi (Reviews)
CREATE TABLE reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. Audit Logs
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  staff_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 13. Indices
CREATE INDEX idx_venues_district ON venues(district);
CREATE INDEX idx_pitches_venue ON pitches(venue_id);
CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_holds_expiry ON booking_holds(expires_at);

-- =========================================================================
-- MASSIVE SEED DATA - FIX UUIDS
-- =========================================================================

-- A. Categories
INSERT INTO pitch_categories (id, name, capacity, base_price) VALUES
(1, 'Sân 5 Người', 10, 250000),
(2, 'Sân 7 Người', 14, 450000),
(3, 'Sân 11 Người', 22, 1200000);

-- B. Profiles
INSERT INTO profiles (id, full_name, phone, role) VALUES
('aa000000-0000-4000-a000-000000000001', 'Admin Hệ Thống', '0901111111', 'admin'),
('aa000000-0000-4000-a000-000000000002', 'Lê Nhân Viên 1', '0902222222', 'staff'),
('aa000000-0000-4000-a000-000000000003', 'Trần Khách Hàng', '0903333333', 'customer');

-- C. Venues
INSERT INTO venues (id, name, address, district, image_url, description, amenities, rating, review_count) VALUES
('bb000000-0000-4000-b000-000000000001', 'Cụm Sân Chảo Lửa', '30 Phan Thúc Duyện, Tân Bình', 'Tân Bình', 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800', 'Tổ hợp thể thao lớn nhất khu vực Sân Bay.', '{wifi, parking, shower, canteen}', 4.8, 450),
('bb000000-0000-4000-b000-000000000002', 'Elite Arena District 7', 'Nguyễn Văn Linh, Quận 7', 'Quận 7', 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?q=80&w=800', 'Sân cỏ chuẩn quốc tế dành cho giới thượng lưu.', '{parking, medical, pro_lighting}', 4.7, 210),
('bb000000-0000-4000-b000-000000000003', 'Sân Vận Động Tao Đàn', '1 Huyền Trân Công Chúa, Quận 1', 'Quận 1', 'https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=800', 'Vị trí đắc địa ngay trung tâm thành phố.', '{wifi, parking, shower}', 4.2, 530),
('bb000000-0000-4000-b000-000000000004', 'Thăng Long Sports', '2 Phan Thúc Duyện, Tân Bình', 'Tân Bình', 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?q=80&w=800', 'Mặt cỏ mới, phẳng và êm ái.', '{parking, canteen}', 4.5, 120);

-- D. Pitches (Sử dụng UUID thật)
INSERT INTO pitches (id, venue_id, category_id, name) VALUES
('cc000000-0000-4000-c001-000000000001', 'bb000000-0000-4000-b000-000000000001', 1, 'Sân 5 - A1'),
('cc000000-0000-4000-c001-000000000002', 'bb000000-0000-4000-b000-000000000001', 1, 'Sân 5 - A2'),
('cc000000-0000-4000-c001-000000000003', 'bb000000-0000-4000-b000-000000000001', 2, 'Sân 7 - B1'),
('cc000000-0000-4000-c002-000000000001', 'bb000000-0000-4000-b000-000000000002', 1, 'Sân 5 - VIP 1'),
('cc000000-0000-4000-c003-000000000001', 'bb000000-0000-4000-b000-000000000003', 2, 'Sân Main Tao Đàn'),
('cc000000-0000-4000-c004-000000000001', 'bb000000-0000-4000-b000-000000000004', 1, 'Sân cỏ 5 - T1');

-- E. Services
INSERT INTO services (venue_id, name, unit_price, category) VALUES
('bb000000-0000-4000-b000-000000000001', 'Nước suối Aquafina', 15000, 'beverage'),
('bb000000-0000-4000-b000-000000000001', 'Thuê áo tập', 10000, 'rental'),
('bb000000-0000-4000-b000-000000000002', 'Bò húc Thái', 25000, 'beverage');

-- F. Pricing Rules
INSERT INTO pricing_rules (venue_id, rule_type, start_time, end_time, multiplier) VALUES
('bb000000-0000-4000-b000-000000000001', 'time_slot_markup', '17:00:00', '20:00:00', 1.40);

-- G. Bookings
INSERT INTO bookings (pitch_id, customer_id, booking_date, start_time, end_time, total_price, status) VALUES
('cc000000-0000-4000-c001-000000000001', 'aa000000-0000-4000-a000-000000000003', CURRENT_DATE, '18:00', '19:00', 350000, 'confirmed');

-- H. Reviews
INSERT INTO reviews (venue_id, user_id, rating, comment) VALUES
('bb000000-0000-4000-b000-000000000001', 'aa000000-0000-4000-a000-000000000003', 5, 'Sân Chảo Lửa rất tuyệt!');
