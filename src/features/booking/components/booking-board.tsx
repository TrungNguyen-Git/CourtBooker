/**
 * Component Bảng chọn giờ 24h.
 * Hiển thị trạng thái các ô giờ (Trống, Đã đặt, Khóa, Giờ vàng) và xử lý chọn giờ.
 */
"use client"

import { cn } from "@/lib/utils"
import { TimeSlot } from "../types"
import { Info } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface BookingBoardProps {
  slots: TimeSlot[];
  selectedSlotIds: string[];
  onToggleSlot: (slot: TimeSlot) => void;
}

export function BookingBoard({ slots, selectedSlotIds, onToggleSlot }: BookingBoardProps) {
  return (
    <div className="space-y-8">
      {/* Header and Legend */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tighter text-on-background">Chọn Khung Giờ</h2>
          <p className="text-muted-foreground text-sm mt-1">Lựa chọn các khung giờ bạn muốn đặt (có thể chọn nhiều).</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full border border-primary"></span>Bình Thường</div>
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-yellow-400"></span>Giờ Vàng (Giảm giá)</div>
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-primary"></span>Đang Chọn</div>
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-600"></span>Đã Đặt</div>
          <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-zinc-900 border border-zinc-700"></span>Khóa</div>
        </div>
      </div>

      {/* 24 Hour Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
        {slots.map((slot) => {
          const isSelected = selectedSlotIds.includes(slot.id);
          const isLoked = slot.status === 'locked';
          const isBooked = slot.status === 'booked';
          const isAvailable = slot.status === 'available';

          return (
            <button
              key={slot.id}
              disabled={!isAvailable}
              onClick={() => onToggleSlot(slot)}
              className={cn(
                "group relative flex flex-col items-center justify-center p-3 rounded-xl transition-all active:scale-95 text-left outline-none",
                // Unavailable States
                isLoked && "border border-zinc-700 bg-zinc-900 cursor-not-allowed",
                isBooked && "border border-red-700 bg-red-600 cursor-not-allowed",
                (!isBooked && !isLoked && !isAvailable) && "border border-border/50 bg-surface-container-low opacity-50 cursor-not-allowed",

                // Available States
                (isAvailable && !isSelected && !slot.isGoldenHour) && "border border-primary hover:bg-primary/5 cursor-pointer",
                (isAvailable && !isSelected && slot.isGoldenHour) && "border border-yellow-500 bg-yellow-400 cursor-pointer shadow-sm hover:bg-yellow-500",

                // Selected State
                isSelected && "border-2 border-primary bg-primary text-white shadow-lg scale-[1.02]"
              )}
            >
              <span className={cn(
                "text-[10px] uppercase font-bold mb-1",
                isLoked ? "text-zinc-500" : "",
                isBooked ? "text-red-200" : "",
                (isAvailable && !isSelected && !slot.isGoldenHour) ? "text-primary" : "",
                (isAvailable && !isSelected && slot.isGoldenHour) ? "text-yellow-900" : "",
                isSelected ? "opacity-90 text-white" : ""
              )}>
                {slot.time}
              </span>

              <div className="flex flex-col items-center">
                {slot.originalPrice && slot.originalPrice > slot.price && (
                  <span className={cn(
                    "text-[10px] line-through leading-none",
                    isSelected ? "text-white/60" : "text-yellow-900/60"
                  )}>
                    đ{slot.originalPrice / 1000}k
                  </span>
                )}
                <span className={cn(
                  "font-extrabold text-sm leading-tight",
                  isLoked ? "text-white/50" : "",
                  isBooked ? "text-white" : "",
                  (isAvailable && !isSelected && !slot.isGoldenHour) ? "text-primary/90" : "",
                  (isAvailable && !isSelected && slot.isGoldenHour) ? "text-black" : "",
                  isSelected ? "text-white" : ""
                )}>
                  đ{slot.price / 1000}k
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Policies */}
      <div className="space-y-6 pt-8 border-t border-border/50">
        <Alert variant="default" className="bg-orange-500/10 border-orange-500/20 text-orange-700">
          <Info className="h-5 w-5 text-orange-700!" />
          <AlertTitle className="font-bold text-sm">Quy định giữ sân 3 Phút</AlertTitle>
          <AlertDescription className="text-sm text-on-surface/70 mt-1">
            Khung giờ bạn chọn sẽ được khóa tạm thời trong 3 phút. Vui lòng hoàn tất thanh toán cọc trong thời gian này để xác nhận.
          </AlertDescription>
        </Alert>
        
        <Card className="rounded-2xl border-border/50 bg-surface-container-low shadow-sm">
          <CardContent className="p-6 md:p-8">
            <h3 className="text-lg font-bold tracking-tighter mb-4 text-on-background">Chính Sách Đặt Sân</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground block mb-2">Hủy / Thay đổi</span>
              <p className="text-sm text-on-surface/70 leading-relaxed">Hủy trước 12h: Hoàn 100% tiền cọc.<br />Hủy sau 12h hoặc No-show: Không hoàn cọc.</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground block mb-2">Đến sân</span>
              <p className="text-sm text-on-surface/70 leading-relaxed">Vui lòng đến trước 15 phút để làm thủ tục check-in. Khách đến trễ sẽ không được cộng bù giờ.</p>
            </div>
          </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
