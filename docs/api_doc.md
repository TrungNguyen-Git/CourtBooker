# Tài liệu thiết kế API (Backend)

Dài liệu này liệt kê các API cần thiết để vận hành hệ thống đặt sân, tích hợp với Supabase.

## 1. Authentication (Auth)
*   `POST /api/auth/login`: Đăng nhập (Admin, Nhân viên, Khách hàng).
*   `POST /api/auth/register`: Đăng ký tài khoản khách hàng.
*   `GET /api/auth/me`: Lấy thông tin người dùng hiện tại.

## 2. Venues & Pits (Quản lý Sân)
*   `GET /api/venues`: Lấy danh sách khu phức hợp.
*   `GET /api/pits/available`: Tìm kiếm sân trống theo thời gian thực (Ngày, Giờ, Loại sân).

## 3. Booking & Booking Management (Đặt sân)
*   `POST /api/bookings/hold`: Tạm giữ sân trong 3 phút (`Holding status`).
*   `POST /api/bookings/confirm`: Xác nhận thanh toán cọc (Thanh toán qua QR thành công).
*   `GET /api/bookings/{id}`: Lấy thông tin chi tiết mã đặt sân (kèm QR Code).
*   `GET /api/bookings/my-bookings`: Khách xem lịch sử đặt chỗ của mình.
*   `POST /api/bookings/cancel`: Hủy đặt sân (áp dụng chính sách hoàn cọc).

## 4. POS (Quản lý tại quầy - Nhân viên)
*   `POST /api/pos/check-in`: Quét QR/Check-in khách vào sân.
*   `POST /api/pos/orders/add-service`: Thêm dịch vụ phát sinh (nước, đồ thuê) vào đơn hàng.
*   `POST /api/pos/check-out`: Tính tổng tiền (Tiền sân + Dịch vụ - Cọc) và kết thúc ca đá.
*   `GET /api/pos/daily-report`: Báo cáo doanh thu cuối ngày.

## 5. Admin (Quản trị hệ thống)
*   `POST /api/admin/pits/recurring`: Đặt lịch cố định hàng tuần cho các đội bóng.
*   `PATCH /api/admin/pricing-rules`: Cập nhật luật tính giá (Hệ số nhân, phần trăm tăng giá cuối tuần/giờ vàng).
*   `GET /api/admin/audit-logs`: Truy vấn lịch sử thao tác của nhân viên (chống gian lận).

## 6. Webhooks & Background Tasks (Tự động hóa)
*   `POST /api/webhooks/payment-confirmation`: Nhận thông báo từ hệ thống ngân hàng để tự động Confirm cọc.
*   `JOB /api/cron/release-holdings`: Tự động giải phóng sân nếu quá 3 phút chưa thanh toán.

