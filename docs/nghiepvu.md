# Quy trình Nghiệp vụ: Hệ thống Quản lý Sân Thể Thao

## 1. Quy trình Đặt sân & Giữ chỗ (Booking Flow)
Quy trình này đảm bảo tính tự động hóa và tránh tình trạng trùng lịch (Double-booking).

*   **Bước 1 - Tìm kiếm**: Khách hàng lựa chọn ngày, giờ và loại sân (sân 5, 7, hoặc 11). Hệ thống hiển thị các khung giờ còn trống theo thời gian thực (Supabase Realtime).
*   **Bước 2 - Khóa sân (Holding)**: Sau khi khách nhấn đặt, sân sẽ được tạm khóa trong **3 phút**. Hệ thống tự động giải phóng sân nếu hết thời gian này mà chưa có xác nhận thanh toán.
*   **Bước 3 - Thanh toán tiền cọc**: Áp dụng mức cọc **CỐ ĐỊNH** (ví dụ: 100.000 VNĐ/ca). Khách thực hiện quét mã QR chuyển khoản trực tiếp vào ngân hàng của chủ sân.
*   **Bước 4 - Xác nhận**: Khi thanh toán thành công, hệ thống tự động gửi **Mã đặt sân (QR Code)** qua Email hoặc hiển thị trong tài khoản để check-in.

## 2. Quy trình Quản lý tại quầy (POS Integration)
Tối ưu hóa vận hành trực tiếp và kiểm soát doanh thu dịch vụ.

*   **Check-in**: Nhân viên quét mã QR của khách để mở ca đá chính thức trên hệ thống. Trạng thái Booking chuyển từ `Confirmed` sang `Checking-in`.
*   **Dịch vụ phát sinh**: Nhân viên cập nhật các dịch vụ (nước uống, thuê đồ, áo thi đấu) trực tiếp vào mã đơn hàng hiện tại.
*   **Check-out (Thanh toán cuối)**:
    *   `Tổng tiền thanh toán = Tiền sân + Tiền dịch vụ - Tiền cọc cố định`.
*   **Đối soát**: Kết thúc ngày, nhân viên "Chốt ca" để xuất báo cáo doanh thu tiền mặt và chuyển khoản. Mọi thay đổi đều được lưu Log.

## 3. Quy trình Đặt lịch cố định (Recurring Booking)
*   **Chức năng**: Admin/nhân viên nhập lịch cố định hàng tuần cho các đội bóng sinh hoạt định kỳ.
*   **Xử lý**: Hệ thống tự động khóa (Block) các khung giờ này trong nhiều tuần liên tiếp để ngăn khách vãng lai đặt đè lên.

## 4. Quy trình Hủy lịch & Hoàn cọc (Cancellation Policy)
*   **Hủy trước 12 giờ**: Khách hàng được hỗ trợ hoàn lại tiền cọc (thực hiện thủ công bởi Admin).
*   **Hủy sau 12 giờ hoặc No-show**: Khách hàng mất hoàn toàn tiền cọc cố định.

## 5. Xử lý các trường hợp ngoại lệ (Edge Cases)
*   **Xử lý quá giờ (Overtime)**: Nếu khách sử dụng sân quá 3 phút so với giờ hẹn, hệ thống gợi ý thu thêm phí phát sinh khi làm thủ tục Check-out.
*   **Điều chuyển sân đột xuất**: Admin có quyền điều chuyển lịch sang sân khác cùng loại nếu sân gặp sự cố kỹ thuật và cập nhật thông báo cho khách.
*   **Thanh toán thất bại**: Sau 3 phút giữ sân (holding duration) mà chưa xác nhận thanh toán, hệ thống tự động giải phóng sân về trạng thái "Trống".

## 6. Lưu ý cho việc triển khai Backend & Database
*   **Bảng giá linh hoạt**: Hệ thống sử dụng công thức **Giá cơ bản (Base Price) + Hệ số nhân (Multiplier)** để tính giá tiền tự động. Base Price được gán tĩnh cho từng loại sân, các khoảng giờ vàng hoặc cuối tuần sẽ tạo ra hệ số nhân (VD: `1.2` = tăng 20%) hỗ trợ Admin nhàn rỗi hơn khi thiết lập giá.
*   **Bảo mật & Chống gian lận**: Toàn bộ thao tác chỉnh sửa dịch vụ của nhân viên phải được lưu `Audit Logs`.
