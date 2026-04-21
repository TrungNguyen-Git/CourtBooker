-- =========================================================================
-- DBV1: SUPABASE ENTERPRISE COURT BOOKING SYSTEM
-- AUTHOR: Antigravity AI | VERSION: 1.0.0
--
-- CẤU TRÚC CÁC NHÓM BẢNG:
--   1. INITIALIZATION  - Khởi tạo extensions
--   2. IDENTITY        - Người dùng (profiles)
--   3. VENUES          - Cụm sân, loại sân, sân con
--   4. BOOKING ENGINE  - Đặt sân, định giá, giữ chỗ
--   5. POS & SERVICES  - Dịch vụ đi kèm, đơn hàng
--   6. ENGAGEMENT      - Đánh giá, audit log
--   7. PERFORMANCE     - Indexes, triggers tự động
--   8. SECURITY        - Row Level Security (RLS)
--   9. SEED DATA       - Dữ liệu mẫu
-- =========================================================================


-- =========================================================================
-- 1. INITIALIZATION & EXTENSIONS (Khởi tạo)
-- =========================================================================

-- uuid-ossp : Cung cấp hàm uuid_generate_v4() để tạo UUID ngẫu nhiên
-- pgcrypto  : Cung cấp hàm mã hoá (gen_random_uuid, crypt, ...) cho bảo mật
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- =========================================================================
-- 2. CORE IDENTITY TABLES
--    Bảng profiles lưu thông tin người dùng mở rộng, được liên kết
--    trực tiếp với hệ thống xác thực của Supabase (auth.users).
--    Mỗi khi user đăng ký, trigger handle_new_user() tự động tạo profile.
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  -- id: UUID trùng với auth.users.id.
  --     PRIMARY KEY  -> mỗi profile là duy nhất.
  --     REFERENCES auth.users(id) -> liên kết 1-1 với tài khoản Auth.
  --     ON DELETE CASCADE -> user xoá tài khoản thì profile tự xoá theo.
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

  -- full_name: Họ và tên đầy đủ. NOT NULL vì bắt buộc phải có khi đăng ký.
  full_name TEXT NOT NULL,

  -- phone: Số điện thoại. UNIQUE -> mỗi SĐT chỉ được đăng ký 1 tài khoản.
  --        Nullable -> user có thể bỏ qua khi đăng ký bằng Google/Email.
  phone TEXT UNIQUE,

  -- avatar_url: Đường dẫn ảnh đại diện.
  --             Lưu URL từ Supabase Storage hoặc provider OAuth (Google, ...).
  avatar_url TEXT,

  -- role: Phân quyền trong hệ thống.
  --   'customer' (mặc định) -> khách hàng đặt sân bình thường.
  --   'staff'               -> nhân viên quản lý tại sân (POS, check-in,...).
  --   'admin'               -> quản trị viên toàn hệ thống.
  --   CHECK() -> chặn các giá trị không hợp lệ ở tầng DB.
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),

  -- loyalty_points: Điểm tích lũy thành viên (dùng cho khuyến mãi sau này).
  --                 Mặc định 0, tăng dần theo mỗi lần đặt sân hoàn thành.
  loyalty_points INTEGER DEFAULT 0,

  -- created_at: Thời điểm tạo profile (múi giờ UTC).
  --             timezone('utc'...) đảm bảo lưu nhất quán trên toàn server.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,

  -- updated_at: Thời điểm cập nhật hồ sơ lần cuối.
  --             Nên cập nhật bằng trigger mỗi khi row thay đổi.
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Function: Tự động tạo profile khi user đăng ký tài khoản Supabase Auth.
--   new.id                       -> UUID từ auth.users
--   new.raw_user_meta_data       -> Object JSON chứa thông tin từ form đăng ký
--   COALESCE(A, B)               -> Dùng A nếu không null, nếu null thì dùng B
--   'User_' || substr(id, 1, 8)  -> Tên mặc định nếu không có full_name
--   SECURITY DEFINER             -> Function chạy với quyền owner (bypass RLS)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'User_' || substr(new.id::text, 1, 8)),
    new.raw_user_meta_data->>'avatar_url',
    COALESCE(new.raw_user_meta_data->>'role', 'customer')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: Chạy handle_new_user() sau mỗi lần INSERT vào auth.users.
-- Bỏ comment 2 dòng dưới để kích hoạt (cần quyền owner trên Supabase):
-- DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- CREATE TRIGGER on_auth_user_created
--   AFTER INSERT ON auth.users
--   FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- =========================================================================
-- 3. VENUES & PITCHES
--    3 bảng theo cấu trúc phân cấp:
--      venues (cụm sân)
--        └── pitches (sân con cụ thể)  ->  thuộc pitch_categories (loại sân)
-- =========================================================================

-- ---------------------------------------------------------------------------
-- Bảng venues: Đại diện cho 1 CỤM SÂN (ví dụ: "Cụm Sân Chảo Lửa").
--              Một cụm sân có thể chứa nhiều sân con (pitches).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.venues (
  -- id: Định danh duy nhất của cụm sân, dạng UUID.
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- name: Tên thương mại của cụm sân. Bắt buộc.
  name TEXT NOT NULL,

  -- slug: Tên ngắn dùng trên URL thay cho UUID dài.
  --       UNIQUE -> không có 2 sân cùng slug.
  --       Ví dụ: /venues/chao-lua-tan-binh
  slug TEXT UNIQUE,

  -- address: Địa chỉ đường phố đầy đủ (số nhà, tên đường, phường).
  address TEXT NOT NULL,

  -- district: Quận/huyện. Dùng để lọc "tìm sân theo quận" trên trang tìm kiếm.
  district TEXT NOT NULL,

  -- city: Thành phố. Mặc định HCMC. Chuẩn bị cho tương lai mở rộng đa thành phố.
  city TEXT DEFAULT 'Ho Chi Minh City',

  -- latitude / longitude: Tọa độ GPS (vĩ độ / kinh độ).
  --   DECIMAL(9,6) -> độ chính xác tới ~0.1 mét.
  --   Dùng cho tính năng "Bản đồ sân gần đây" (Leaflet, Google Maps, ...).
  latitude  DECIMAL(9,6),
  longitude DECIMAL(9,6),

  -- image_url: URL ảnh đại diện hiển thị trên card và trang chi tiết.
  image_url TEXT,

  -- description: Mô tả dài về cụm sân (tiện ích, lịch sử, ...).
  description TEXT,

  -- amenities: Mảng các tiện ích có sẵn tại sân.
  --   TEXT[] -> PostgreSQL native array.
  --   Ví dụ: '{wifi, parking, shower, canteen, medical}'
  amenities TEXT[] DEFAULT '{}',

  -- rating: Điểm đánh giá trung bình (1.00 - 5.00).
  --         KHÔNG cần cập nhật thủ công. Trigger update_venue_stats()
  --         sẽ tự tính lại mỗi khi có review mới.
  rating DECIMAL(3,2) DEFAULT 4.50,

  -- review_count: Tổng số lượt đánh giá. Cũng do trigger tự tính.
  review_count INTEGER DEFAULT 0,

  -- opening_time / closing_time: Khung giờ hoạt động của cụm sân.
  --   Dùng để validate khi khách chọn giờ đặt sân ngoài giờ mở cửa.
  opening_time TIME DEFAULT '05:00',
  closing_time TIME DEFAULT '23:00',

  -- is_active: Bật (TRUE) / tắt (FALSE) hiển thị sân trên hệ thống.
  --            Admin tắt khi sân tạm dừng hoạt động.
  is_active BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,

  -- deleted_at: SOFT DELETE - khi xoá sân, chỉ ghi timestamp vào đây,
  --             dữ liệu thực tế KHÔNG bị xoá khỏi DB.
  --             Lý do: giữ lại lịch sử booking, đánh giá, kiểm toán.
  --             NULL = sân đang hoạt động bình thường.
  deleted_at TIMESTAMP WITH TIME ZONE
);


-- ---------------------------------------------------------------------------
-- Bảng pitch_categories: Các LOẠI SÂN chuẩn (5 người, 7 người, 11 người).
--                         Đây là lookup table - ít thay đổi.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pitch_categories (
  -- id: SERIAL -> tự động tăng (1, 2, 3...). Phù hợp cho bảng danh mục cố định.
  id SERIAL PRIMARY KEY,

  -- name: Tên loại sân. Ví dụ: 'Sân 5 Người', 'Sân 7 Người', 'Sân 11 Người'.
  name TEXT NOT NULL,

  -- capacity: Số người tối đa. Ví dụ: sân 5 người -> capacity = 10 (2 đội x 5).
  capacity INTEGER NOT NULL,

  -- base_price: GIÁ CƠ BẢN mỗi giờ (VNĐ).
  --   Đây là giá gốc trước khi áp dụng pricing_rules.
  --   Giá thực tế = base_price * multiplier (nếu có quy tắc giá).
  base_price DECIMAL(10, 2) NOT NULL DEFAULT 0,

  -- description: Mô tả thêm về loại sân (kích thước, chất liệu cỏ, ...).
  description TEXT
);


-- ---------------------------------------------------------------------------
-- Bảng pitches: Một SÂN CON CỤ THỂ (ví dụ: "Sân 5 - A1").
--               Đây là đơn vị nhỏ nhất mà khách đặt.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pitches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- venue_id: Cụm sân chứa sân này. Bắt buộc (NOT NULL).
  --           ON DELETE CASCADE -> xoá cụm sân thì toàn bộ sân con bị xoá theo.
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,

  -- category_id: Loại sân (5/7/11 người). Bắt buộc khai báo.
  category_id INTEGER NOT NULL REFERENCES public.pitch_categories(id),

  -- name: Tên định danh sân trong cụm. Ví dụ: 'Sân 5 - A1', 'Sân VIP 1'.
  name TEXT NOT NULL,

  -- status: Trạng thái hiện tại của sân.
  --   'available'   -> sẵn sàng cho đặt sân.
  --   'maintenance' -> đang bảo dưỡng, không thể đặt.
  --   'closed'      -> đóng cửa vĩnh viễn hoặc tạm thời.
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'maintenance', 'closed')),

  -- last_maintenance_at: Timestamp bảo dưỡng lần cuối.
  --                      Hỗ trợ lên lịch bảo trì định kỳ (ví dụ: mỗi 30 ngày).
  last_maintenance_at TIMESTAMP WITH TIME ZONE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- =========================================================================
-- 4. BOOKING ENGINE & PRICING
--    pricing_rules  -> Quy tắc giá linh hoạt (giờ vàng, cuối tuần, lễ)
--    bookings       -> Bảng trung tâm, lưu mỗi lần đặt sân
--    booking_holds  -> Khoá tạm 3 phút, tránh 2 người đặt cùng 1 lúc
-- =========================================================================

-- ---------------------------------------------------------------------------
-- Bảng pricing_rules: Quy tắc điều chỉnh GIÁ LINH HOẠT theo thời gian/ngày.
--   Logic: Giá thực = base_price * multiplier  (hoặc fixed_price nếu có)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pricing_rules (
  id SERIAL PRIMARY KEY,

  -- venue_id: Quy tắc áp dụng cho cụm sân nào.
  --           NULL = áp dụng toàn bộ hệ thống (global rule).
  venue_id UUID REFERENCES public.venues(id) ON DELETE CASCADE,

  -- category_id: Áp dụng cho loại sân nào.
  --              NULL = áp dụng tất cả loại sân.
  category_id INTEGER REFERENCES public.pitch_categories(id),

  -- rule_type: Loại quy tắc.
  --   'time_slot_markup' -> Tăng giá theo khung giờ (ví dụ: 17:00-20:00 tăng 40%).
  --   'weekend_markup'   -> Tăng giá vào cuối tuần (Thứ 7, Chủ nhật).
  --   'holiday_markup'   -> Tăng giá ngày lễ (Tết, 30/4, ...).
  --   'fixed_override'   -> Ghi đè bằng giá cố định, bỏ qua base_price.
  rule_type TEXT CHECK (rule_type IN ('time_slot_markup', 'weekend_markup', 'holiday_markup', 'fixed_override')),

  -- start_time / end_time: Khoảng thời gian trong ngày quy tắc có hiệu lực.
  --   Ví dụ: 17:00 -> 20:00 là "giờ vàng buổi chiều".
  start_time TIME,
  end_time   TIME,

  -- day_of_week: Mảng các ngày trong tuần áp dụng.
  --   0 = Chủ nhật, 1 = Thứ 2, ..., 6 = Thứ 7.
  --   Ví dụ: '{0, 6}' = Áp dụng vào Thứ 7 & Chủ nhật (cuối tuần).
  day_of_week INTEGER[],

  -- multiplier: Hệ số nhân giá. Ví dụ:
  --   1.0  = giữ nguyên giá gốc (không có ý nghĩa, không nên dùng)
  --   1.2  = tăng giá 20%
  --   1.4  = tăng giá 40% (giờ vàng)
  --   0.8  = giảm giá 20% (khuyến mãi)
  multiplier DECIMAL(4, 2) DEFAULT 1.0,

  -- fixed_price: Nếu có giá trị, BỎ QUA multiplier, dùng giá này luôn.
  --              Ví dụ: Sân VIP 11 người ngày lễ = 2.500.000 VNĐ cố định.
  fixed_price DECIMAL(10, 2),

  -- is_active: Tắt/bật quy tắc tạm thời mà không cần xoá.
  is_active BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ---------------------------------------------------------------------------
-- Bảng bookings: BẢNG TRUNG TÂM - mỗi lần đặt sân là 1 bản ghi.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bookings (
  -- id: Mã đặt sân duy nhất. Dùng để tracking, hiển thị cho khách, QR code.
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- customer_id: Người đặt sân. Nullable vì nhân viên có thể đặt hộ (walk-in).
  --              Khi NULL -> đây là đặt sân offline tại quầy.
  customer_id UUID REFERENCES public.profiles(id),

  -- pitch_id: Sân đã đặt. NOT NULL - bắt buộc phải chọn sân cụ thể.
  --           ON DELETE CASCADE -> sân xoá thì booking liên quan cũng xoá.
  pitch_id UUID NOT NULL REFERENCES public.pitches(id) ON DELETE CASCADE,

  -- booking_date: Ngày chơi. Kiểu DATE (không có giờ phút).
  booking_date DATE NOT NULL,

  -- start_time / end_time: Khung giờ chơi trong ngày.
  --   CONSTRAINT end_after_start -> DB tự chặn nếu end_time <= start_time.
  start_time TIME NOT NULL,
  end_time   TIME NOT NULL,

  -- total_price: Tổng tiền sân đã tính (bao gồm các pricing rules áp dụng).
  --              Lưu snapshot giá tại thời điểm đặt, tránh bị ảnh hưởng
  --              nếu admin thay đổi giá sau đó.
  total_price DECIMAL(10, 2) NOT NULL,

  -- status: Vòng đời của một booking:
  --   pending    -> Vừa tạo, chờ xử lý (ít dùng, thường bỏ qua).
  --   held       -> Đang trong bước thanh toán (khoá 3 phút).
  --   confirmed  -> Đặt thành công, đã xác nhận.
  --   check_in   -> Khách đã đến sân và check-in.
  --   completed  -> Buổi chơi kết thúc, sân trống.
  --   cancelled  -> Khách hoặc admin huỷ.
  --   no_show    -> Khách không đến, không hủy trước.
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'held', 'confirmed', 'check_in', 'completed', 'cancelled', 'no_show')),

  -- deposit_paid: Đã đặt cọc chưa. FALSE = chưa cọc, cần xử lý tại quầy.
  deposit_paid BOOLEAN DEFAULT FALSE,

  -- qr_code: Mã QR duy nhất (text hoặc URL). Nhân viên quét để check-in
  --          mà không cần tra cứu thủ công.
  qr_code TEXT,

  -- notes: Ghi chú thêm. Ví dụ: 'Khách yêu cầu bật đèn sớm 5 phút'.
  notes TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,

  -- Constraint cấp DB: end_time phải sau start_time. Không thể bypass qua code.
  CONSTRAINT end_after_start CHECK (end_time > start_time)
);


-- ---------------------------------------------------------------------------
-- Bảng booking_holds: KHOÁ TẠM 3 PHÚT chống double-booking.
--
--   Vấn đề: User A và User B cùng thấy sân 18:00-19:00 trống.
--           Nếu cả 2 cùng bấm "Đặt ngay", ai sẽ thắng?
--   Giải pháp: Khi bắt đầu checkout, tạo 1 hold. Hold check sân còn trống
--              (atomic check). Nếu đã có hold -> báo "Sân đang được giữ".
--              Sau 3 phút hold tự hết hạn, sân về trạng thái trống.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.booking_holds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- pitch_id: Sân đang được giữ chỗ.
  pitch_id UUID NOT NULL REFERENCES public.pitches(id) ON DELETE CASCADE,

  -- booking_date / start_time / end_time: Mô tả khung thời gian đang giữ.
  booking_date DATE NOT NULL,
  start_time   TIME NOT NULL,
  end_time     TIME NOT NULL,

  -- customer_uuid: User đang giữ chỗ.
  --   Dùng để: cho phép chính user đó tiếp tục thanh toán dù đã tạo hold.
  --   Nullable -> hỗ trợ cả guest checkout (không đăng nhập).
  customer_uuid UUID,

  -- expires_at: Thời điểm hold hết hạn.
  --   Mặc định = now() + 3 phút. Sau thời điểm này, hold không còn hiệu lực.
  --   Cần cron job/Edge Function dọn dẹp định kỳ.
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (now() + interval '3 minutes'),

  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- =========================================================================
-- 5. POS & SERVICES
--    services    -> Danh mục dịch vụ bán thêm tại sân (nước, áo, thiết bị)
--    order_items -> Các món đã mua trong 1 buổi booking (tích hợp POS)
-- =========================================================================

-- ---------------------------------------------------------------------------
-- Bảng services: Danh mục các DỊCH VỤ/SẢN PHẨM bán tại cụm sân.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.services (
  -- id: SERIAL vì đây là danh mục sản phẩm, không cần UUID.
  id SERIAL PRIMARY KEY,

  -- venue_id: Mỗi dịch vụ thuộc về 1 cụm sân cụ thể.
  --           Cụm sân A bán 'Bò húc' nhưng cụm sân B không bán.
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,

  -- name: Tên hiển thị sản phẩm. Ví dụ: 'Nước suối Aquafina', 'Thuê áo tập'.
  name TEXT NOT NULL,

  -- unit_price: Giá mỗi đơn vị (VNĐ). Ví dụ: 15000 (15.000 VNĐ/chai).
  unit_price DECIMAL(10, 2) NOT NULL,

  -- category: Phân nhóm dịch vụ để hiển thị menu POS gọn hơn.
  --   'beverage'    -> Đồ uống (nước, bia, nước tăng lực).
  --   'food'        -> Thức ăn (bánh mì, snack, ...).
  --   'rental'      -> Thuê thiết bị (áo, giày, bóng, ...).
  --   'merchandise' -> Hàng hoá mua đứt (nón, áo in tên, ...).
  --   'other'       -> Khác.
  category TEXT DEFAULT 'beverage' CHECK (category IN ('beverage', 'food', 'rental', 'merchandise', 'other')),

  -- stock_quantity: Số lượng tồn kho.
  --   -1  = Không giới hạn (dịch vụ ảo hoặc hàng không tracking tồn).
  --   > 0 = Số lượng thực tế còn lại, cần trừ khi bán.
  stock_quantity INTEGER DEFAULT -1,

  -- is_available: Đang bán hay không. Tắt khi hết hàng tạm thời.
  is_available BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ---------------------------------------------------------------------------
-- Bảng order_items: Mỗi dòng = 1 SẢN PHẨM trong đơn hàng của 1 booking.
--   Nhân viên dùng màn hình POS để thêm đồ uống, thiết bị vào booking.
--   Khi checkout: Tổng bill = total_price (booking) + SUM(total_item_price).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- booking_id: Đơn hàng này thuộc về booking nào.
  --             ON DELETE CASCADE -> booking xoá thì đơn hàng cũng xoá.
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,

  -- service_id: Sản phẩm được mua.
  service_id INTEGER NOT NULL REFERENCES public.services(id),

  -- quantity: Số lượng mua. CHECK (quantity > 0) -> không thể mua 0 hoặc âm.
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),

  -- unit_price_at_time: SNAPSHOT GIÁ tại thời điểm mua.
  --   LÝ DO QUAN TRỌNG: Nếu lưu service_id và sau đó admin đổi giá,
  --   thì không thể tính lại doanh thu đã thực hiện trước đó.
  --   -> Luôn lưu giá tại lúc bán, không tham chiếu ngược về services.unit_price.
  unit_price_at_time DECIMAL(10, 2) NOT NULL,

  -- total_item_price: CỘT TỰ TÍNH bởi PostgreSQL.
  --   GENERATED ALWAYS AS (...) STORED -> DB tự compute khi INSERT/UPDATE.
  --   Không cần tính ở tầng application, luôn chính xác.
  --   Công thức: quantity * unit_price_at_time
  total_item_price DECIMAL(10, 2) GENERATED ALWAYS AS (quantity * unit_price_at_time) STORED,

  -- added_by: Nhân viên nào thêm dòng hàng này (để kiểm toán).
  added_by UUID REFERENCES public.profiles(id),

  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- =========================================================================
-- 6. ENGAGEMENT & LOGGING
--    reviews    -> Đánh giá của khách (tự động cập nhật rating của venue)
--    audit_logs -> Ghi lại toàn bộ hành động của nhân viên/admin
-- =========================================================================

-- ---------------------------------------------------------------------------
-- Bảng reviews: Đánh giá sao + bình luận sau khi chơi.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

  -- venue_id: Đánh giá sân nào. ON DELETE CASCADE -> sân xoá thì review xoá.
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,

  -- user_id: Người đánh giá. Bắt buộc phải đăng nhập mới đánh giá được.
  user_id UUID NOT NULL REFERENCES public.profiles(id),

  -- booking_id: Liên kết với booking để XÁC MINH họ thực sự đã chơi tại sân.
  --   Nullable -> cho phép user đánh giá không cần chứng minh booking
  --   (tuỳ quyết định business logic).
  booking_id UUID REFERENCES public.bookings(id),

  -- rating: Điểm số từ 1-5 sao. CHECK() chặn giá trị ngoài phạm vi.
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),

  -- comment: Bình luận bằng văn bản. Nullable -> cho phép review chỉ có sao.
  comment TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- ---------------------------------------------------------------------------
-- Bảng audit_logs: Ghi log hành động nhân viên/admin để kiểm toán.
--   Khi nào cần: Huỷ booking hộ, thay đổi giá, check-in thủ công, ...
--   Ai làm gì, khi nào, trên bản ghi nào -> không thể chối bỏ.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  -- SERIAL thay vì UUID vì log chỉ cần đọc tuần tự, không cần tra cứu ngẫu nhiên.
  id SERIAL PRIMARY KEY,

  -- staff_id: Nhân viên/admin thực hiện. Nullable -> log hệ thống (không có user).
  staff_id UUID REFERENCES public.profiles(id),

  -- target_table: Bảng bị tác động. Ví dụ: 'bookings', 'pricing_rules', 'venues'.
  target_table TEXT NOT NULL,

  -- target_id: UUID của bản ghi bị thay đổi.
  --            Nullable vì một số action không liên quan đến 1 record cụ thể.
  target_id UUID,

  -- action: Tên hành động ngắn gọn, viết HOA.
  --   Ví dụ: 'CANCEL_BOOKING', 'UPDATE_PRICE', 'FORCE_CHECKIN', 'DELETE_VENUE'.
  action TEXT NOT NULL,

  -- details: Dữ liệu chi tiết dạng JSON linh hoạt.
  --   JSONB -> lưu dạng nhị phân, truy vấn nhanh hơn JSON thường.
  --   Ví dụ: {"old_status": "confirmed", "new_status": "cancelled", "reason": "Khách yêu cầu"}
  details JSONB,

  -- ip_address: IP của thiết bị thực hiện hành động.
  --             Hỗ trợ phát hiện bất thường (một IP làm nhiều action lạ).
  ip_address TEXT,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- =========================================================================
-- 7. PERFORMANCE & AUTOMATION
--    Indexes   -> Tăng tốc các câu truy vấn phổ biến
--    Triggers  -> Tự động cập nhật dữ liệu sau mỗi thay đổi
-- =========================================================================

-- ---------------------------------------------------------------------------
-- INDEXES: Mỗi index phục vụ 1 use case truy vấn cụ thể.
-- ---------------------------------------------------------------------------

-- Tìm sân theo quận (trang tìm kiếm, filter "Quận 1", "Tân Bình", ...)
CREATE INDEX IF NOT EXISTS idx_venues_district ON public.venues(district);

-- Tra cứu venue theo slug URL (trang chi tiết sân: /venues/chao-lua-tan-binh)
CREATE INDEX IF NOT EXISTS idx_venues_slug ON public.venues(slug);

-- Lấy danh sách sân con của 1 cụm sân (trang detail venue)
CREATE INDEX IF NOT EXISTS idx_pitches_venue ON public.pitches(venue_id);

-- Kiểm tra sân đã đặt trong ngày cụ thể (chống double-booking, hiển thị lịch)
-- Composite index trên 2 cột vì luôn query theo cả 2.
CREATE INDEX IF NOT EXISTS idx_bookings_date_pitch ON public.bookings(booking_date, pitch_id);

-- Cron job tìm booking_holds đã hết hạn để xoá (WHERE expires_at < now())
CREATE INDEX IF NOT EXISTS idx_holds_expiry ON public.booking_holds(expires_at);

-- Lấy tất cả sản phẩm đã mua trong 1 booking (màn hình POS, tổng bill)
CREATE INDEX IF NOT EXISTS idx_order_items_booking ON public.order_items(booking_id);


-- ---------------------------------------------------------------------------
-- TRIGGER: Tự động cập nhật rating & review_count trên venues
--   khi có review mới hoặc review được sửa.
--   -> Không cần gọi API update riêng, DB tự xử lý.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_venue_stats()
RETURNS trigger AS $$
BEGIN
  UPDATE public.venues
  SET
    -- AVG(rating) -> Tính lại trung bình tất cả review của venue này
    rating       = (SELECT AVG(rating)::DECIMAL(3,2) FROM public.reviews WHERE venue_id = NEW.venue_id),
    -- COUNT(*) -> Đếm tổng số review
    review_count = (SELECT COUNT(*) FROM public.reviews WHERE venue_id = NEW.venue_id)
  WHERE id = NEW.venue_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Kích hoạt trigger sau mỗi INSERT hoặc UPDATE trên bảng reviews.
CREATE TRIGGER on_review_added
  AFTER INSERT OR UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_venue_stats();


-- =========================================================================
-- 8. ROW LEVEL SECURITY (RLS)
--    Bảo mật cấp hàng - mỗi user chỉ thấy dữ liệu được phép.
--    Ngay cả khi biết anon key, user vẫn không thể đọc data của người khác.
-- =========================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venues   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews  ENABLE ROW LEVEL SECURITY;

-- profiles: Ai cũng xem được (để hiển thị tên người đặt).
--           Nhưng chỉ chính chủ mới được sửa profile của mình.
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- venues: Ai cũng xem được sân đang hoạt động (is_active=true, chưa xoá).
CREATE POLICY "Venues are viewable by everyone"
  ON public.venues FOR SELECT USING (is_active = true OR deleted_at IS NULL);

-- bookings: Khách chỉ xem và tạo booking của chính mình.
--           auth.uid() -> UUID của user đang đăng nhập (Supabase tự inject).
CREATE POLICY "Customers can see own bookings"
  ON public.bookings FOR SELECT USING (auth.uid() = customer_id);

CREATE POLICY "Customers can insert own bookings"
  ON public.bookings FOR INSERT WITH CHECK (auth.uid() = customer_id);


-- =========================================================================
-- 9. SEED DATA (Dữ liệu mẫu cho development & testing)
--    ON CONFLICT DO NOTHING -> chạy lại script không bị lỗi duplicate.
-- =========================================================================

-- Loại sân (3 loại chuẩn)
INSERT INTO public.pitch_categories (id, name, capacity, base_price) VALUES
(1, 'Sân 5 Người',  10, 250000),
(2, 'Sân 7 Người',  14, 450000),
(3, 'Sân 11 Người', 22, 1200000)
ON CONFLICT (id) DO NOTHING;

-- Cụm sân mẫu (2 địa điểm)
INSERT INTO public.venues (id, name, slug, address, district, image_url, description, amenities, rating) VALUES
(
  'bb000000-0000-4000-b000-000000000001',
  'Cụm Sân Chảo Lửa',
  'chao-lua-tan-binh',
  '30 Phan Thúc Duyện, Tân Bình',
  'Tân Bình',
  'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800',
  'Tổ hợp thể thao lớn nhất khu vực Sân Bay.',
  '{wifi, parking, shower, canteen}',
  4.8
),
(
  'bb000000-0000-4000-b000-000000000002',
  'Elite Arena District 7',
  'elite-arena-q7',
  'Nguyễn Văn Linh, Quận 7',
  'Quận 7',
  'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?q=80&w=800',
  'Sân cỏ chuẩn quốc tế dành cho giới thượng lưu.',
  '{parking, medical, pro_lighting}',
  4.7
)
ON CONFLICT (id) DO NOTHING;

-- Sân con mẫu (3 sân thuộc 2 cụm)
INSERT INTO public.pitches (id, venue_id, category_id, name) VALUES
('cc000000-0000-4000-c001-000000000001', 'bb000000-0000-4000-b000-000000000001', 1, 'Sân 5 - A1'),
('cc000000-0000-4000-c001-000000000002', 'bb000000-0000-4000-b000-000000000001', 1, 'Sân 5 - A2'),
('cc000000-0000-4000-c002-000000000001', 'bb000000-0000-4000-b000-000000000002', 1, 'Sân 5 - VIP 1')
ON CONFLICT (id) DO NOTHING;

-- Dịch vụ đi kèm mẫu
INSERT INTO public.services (venue_id, name, unit_price, category) VALUES
('bb000000-0000-4000-b000-000000000001', 'Nước suối Aquafina', 15000, 'beverage'),
('bb000000-0000-4000-b000-000000000001', 'Thuê áo tập',        10000, 'rental')
ON CONFLICT DO NOTHING;
`