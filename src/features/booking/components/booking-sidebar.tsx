/**
 * Component Sidebar chi tiết đặt sân.
 * Tính toán tổng tiền, tiền cọc và điều hướng sang cổng thanh toán.
 */
"use client"

import { Clock, CheckCircle } from "lucide-react"
import { TimeSlot } from "../types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface BookingSidebarProps {
  selectedSlots: TimeSlot[];
  onBookNow: () => void;
  depositRatio: number; // e.g. 0.3 for 30% or a fixed amount like 100000
  isFixedDeposit: boolean;
}

export function BookingSidebar({ selectedSlots, onBookNow, depositRatio, isFixedDeposit }: BookingSidebarProps) {
  const handleBookNow = () => {
    toast("Đang tải cổng thanh toán...", {
      description: "Vị trí của bạn đã được khóa an toàn trong 3 phút.",
      action: {
        label: "Hủy",
        onClick: () => console.log("Cancel payment"),
      },
    })
    
    if (onBookNow) onBookNow()
  }

  const subtotal = selectedSlots.reduce((acc, slot) => acc + slot.price, 0);
  const adminFee = selectedSlots.length > 0 ? 5000 : 0; // Fixed small fee as per example
  const total = subtotal + adminFee;
  
  const depositDue = selectedSlots.length > 0 
    ? (isFixedDeposit ? depositRatio : total * depositRatio)
    : 0;

  return (
    <Card className="bg-surface-container-lowest rounded-2xl shadow-xl shadow-zinc-200/50 border-border/50">
      <CardContent className="p-6 md:p-8">
        <h3 className="text-xl md:text-2xl font-black tracking-tighter mb-6 text-on-background">Chi Tiết Đặt Sân</h3>

      
      {selectedSlots.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <Clock className="w-12 h-12 text-muted-foreground/30 mb-3" />
          <p className="text-muted-foreground font-medium">Chưa có khung giờ nào được chọn.</p>
        </div>
      ) : (
        <div className="space-y-4 mb-6 md:mb-8">
          {selectedSlots.map((slot) => (
            <div key={slot.id} className="flex items-center justify-between p-4 rounded-xl bg-surface-container-low border border-border/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Clock className="text-primary" size={20} />
                </div>
                <div>
                  <p className="font-bold text-sm tracking-tight text-on-background">{slot.time}</p>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{slot.isGoldenHour ? 'Giờ Vàng' : 'Giờ Thường'}</p>
                </div>
              </div>
              <span className="font-extrabold text-on-surface">đ{slot.price.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3 py-6 border-t border-border/50">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground font-medium">Tạm tính</span>
          <span className="font-bold text-on-surface">đ{subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground font-medium">Phí dịch vụ</span>
          <span className="font-bold text-on-surface">đ{adminFee.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center pt-3 mt-3 border-t border-border/50">
          <span className="text-lg font-black tracking-tighter text-on-background">Tổng Cộng</span>
          <span className="text-2xl font-black text-primary tracking-tighter">đ{total.toLocaleString()}</span>
        </div>
      </div>

      <div className="bg-primary/5 rounded-xl p-4 mb-6 md:mb-8 flex items-center justify-between border border-primary/20">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-black tracking-widest text-primary/80">Tiền cọc ({isFixedDeposit ? 'Cố định' : `${depositRatio * 100}%`})</span>
          <span className="text-lg font-black text-on-surface">đ{depositDue.toLocaleString()}</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
          <CheckCircle className="text-primary text-sm" size={16} />
        </div>
      </div>

      <Button 
        disabled={selectedSlots.length === 0}
        onClick={handleBookNow}
        className="w-full cta-gradient text-white h-14 rounded-xl font-bold tracking-tight text-lg shadow-lg active:scale-95 transition-transform disabled:opacity-50 border-none outline-none"
      >
        Tiếp Tục Thanh Toán
      </Button>
      
      <p className="text-center text-[10px] text-muted-foreground mt-4 font-bold uppercase tracking-widest">Giao dịch được mã hóa an toàn 256-bit</p>
      </CardContent>
    </Card>
  )
}
