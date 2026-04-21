"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { BookingBoard } from "@/features/booking/components/booking-board"
import { BookingSidebar } from "@/features/booking/components/booking-sidebar"
import { TimeSlot } from "@/features/booking/types"
import { PitchInfo } from "@/types"
import { MapPin, ArrowLeft } from "lucide-react"

interface BookingClientProps {
  pitch: PitchInfo;
  initialSlots: TimeSlot[];
}

export function BookingClient({ pitch, initialSlots }: BookingClientProps) {
  const router = useRouter();
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);
  const [slots, setSlots] = useState<TimeSlot[]>(initialSlots);

  const handleToggleSlot = (slot: TimeSlot) => {
    setSelectedSlotIds(prev => {
      if (prev.includes(slot.id)) {
        return prev.filter(id => id !== slot.id);
      }
      return [...prev, slot.id];
    });
  }

  const selectedSlots = slots.filter(s => selectedSlotIds.includes(s.id));

  return (
    <main className="flex-1 w-full">
        {/* Banner Sân được chọn */}
        <div className="relative h-[250px] md:h-[300px] overflow-hidden">
          <img 
            src={pitch.image} 
            alt={pitch.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"></div>
          
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-7xl mx-auto px-6 w-full">
              <button 
                onClick={() => router.back()}
                className="flex items-center text-white/80 hover:text-white text-sm font-semibold mb-4 transition-colors"
              >
                <ArrowLeft size={16} className="mr-1" />
                Quay lại danh sách
              </button>
              
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-primary px-3 py-1 text-white text-[10px] font-bold uppercase tracking-wider rounded-full">Sân Đã Chọn</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tighter text-white mb-3">{pitch.title}</h1>
              <div className="flex items-center text-white/80">
                <MapPin size={18} className="mr-1.5" />
                <span className="font-medium">{pitch.location}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content: Timeline & Sidebar */}
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col xl:flex-row gap-12 items-start">
            
            {/* Lưới chọn giờ (Trái) */}
            <div className="flex-1 w-full bg-surface-container-lowest p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm">
               <BookingBoard 
                  slots={slots}
                  selectedSlotIds={selectedSlotIds}
                  onToggleSlot={handleToggleSlot}
                />
            </div>
            
            {/* Cột Thanh toán (Phải) */}
            <div className="w-full xl:w-[400px] shrink-0 sticky top-28">
              <BookingSidebar 
                selectedSlots={selectedSlots}
                isFixedDeposit={true}
                depositRatio={100000} // Fixed 100k
                onBookNow={() => alert("Hệ thống đang kết nối cổng thanh toán thực...")}
              />
            </div>

          </div>
        </div>
    </main>
  );
}
