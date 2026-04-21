/**
 * Các kiểu dữ liệu nội bộ phục vụ cho tính năng Booking.
 * Bao gồm thông tin khung giờ (TimeSlot) và Item trong giỏ hàng.
 */
export interface TimeSlot {
  id: string;
  time: string;
  price: number;
  originalPrice?: number;
  status: 'available' | 'locked' | 'booked';
  isGoldenHour?: boolean;
}

import { PitchInfo } from "@/types";

export interface BookingItem {
  pitch: PitchInfo;
  slot: TimeSlot;
}
