import { supabase } from "./supabase/client";
import { generateSlots } from "@/features/booking/utils";
import { TimeSlot } from "@/features/booking/types";

/**
 * Service quản lý Lịch đặt sân và Giữ chỗ (Holding).
 * Toàn bộ logic dựa trên dữ liệu thực từ bảng bookings và booking_holds.
 */
export class BookingService {

  /**
   * Lấy danh sách khung giờ 24h cho một sân cụ thể.
   * Kết hợp cấu trúc generateSlots với trạng thái Real-time từ DB.
   */
  static async getSlotsByPitchId(pitch_id: string, date: string): Promise<TimeSlot[]> {
     try {
       // 1. Tạo 24 khung giờ mặc định
       const slots = generateSlots();
       
       if (!supabase) return slots;

       // 2. Truy vấn các đơn đặt sân CHÍNH THỨC trong ngày
       const { data: realBookings, error: bookingErr } = await supabase
         .from("bookings")
         .select("start_time, status")
         .eq("pitch_id", pitch_id)
         .eq("booking_date", date)
         .in("status", ["confirmed", "check_in", "completed"]);

       if (bookingErr) throw bookingErr;

       // 3. Truy vấn các đơn đang được GIỮ CHỖ (Holding - 3 phút)
       const { data: holds, error: holdErr } = await supabase
         .from("booking_holds")
         .select("start_time")
         .eq("pitch_id", pitch_id)
         .eq("booking_date", date)
         .gt("expires_at", new Date().toISOString());

       if (holdErr) throw holdErr;

       // 4. Map trạng thái thực vào danh sách slots
       return slots.map(slot => {
          const slotTimePrefix = slot.id; // "18:00"

          // Check nếu có booking trùng khung giờ
          const isBooked = realBookings?.some(b => b.start_time.startsWith(slotTimePrefix));
          if (isBooked) return { ...slot, status: "booked" };

          // Check nếu có người đang giữ sân
          const isHeld = holds?.some(h => h.start_time.startsWith(slotTimePrefix));
          if (isHeld) return { ...slot, status: "locked" };

          return slot;
       });

     } catch (error) {
       console.error("BookingService.getSlotsByPitchId error:", error);
       return generateSlots();
     }
  }

  /**
   * Tạo lệnh giữ chỗ (Hold) sân trong 3 phút.
   */
  static async holdPitch(pitch_id: string, date: string, startTime: string, endTime: string) {
    if (!supabase) return false;
    
    const { error } = await supabase
      .from("booking_holds")
      .insert({
        pitch_id,
        booking_date: date,
        start_time: startTime,
        end_time: endTime
      });
    
    return !error;
  }
}
