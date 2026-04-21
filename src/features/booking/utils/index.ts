import { TimeSlot } from "../types";

/**
 * Utility: Tạo danh sách 24 khung giờ mặc định cho một ngày.
 * Logic: Tạo cấu trúc sơ bộ, giá tiền sẽ được BookingService cập nhật dựa trên DB/Giờ vàng.
 */
export const generateSlots = (): TimeSlot[] => {
  return Array.from({ length: 24 }).map((_, i) => {
    const hour = i.toString().padStart(2, '0');
    const isPast = i < 6; // Đóng cửa sáng sớm
    const isGoldenHour = (i >= 17 && i <= 20); // Giờ vàng 17h-20h
    
    return {
      id: `${hour}:00`,
      time: `${hour}:00 - ${String(i+1).padStart(2,'0')}:00`,
      price: isGoldenHour ? 350000 : 250000,
      originalPrice: isGoldenHour ? 400000 : undefined,
      status: isPast ? 'locked' : 'available',
      isGoldenHour
    }
  });
};
