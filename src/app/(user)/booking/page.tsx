/**
 * Trang chi tiết đặt chỗ của một sân cụ thể.
 * Chuyển sang Server Component để fetch dữ liệu thực từ PitchService và BookingService.
 */
import { Suspense } from "react";
import { BookingClient } from "@/features/booking/components/booking-client";
import { PitchService } from "@/services/pitch.service";
import { BookingService } from "@/services/booking.service";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";

interface BookingPageProps {
  searchParams: Promise<{ pitchId?: string }>;
}

async function BookingData({ pitchId }: { pitchId: string }) {
  // Lấy dữ liệu sân bóng thực tế
  const pitch = await PitchService.getPitchById(pitchId);
  
  if (!pitch) {
    redirect("/search");
  }

  // Lấy danh sách khung giờ thực tế cho ngày hiện tại (hoặc chọn ngày tùy ý)
  const today = new Date().toISOString().split('T')[0];
  const slots = await BookingService.getSlotsByPitchId(pitchId, today);

  return <BookingClient pitch={pitch} initialSlots={slots} />;
}

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const params = await searchParams;
  const pitchId = params.pitchId;

  if (!pitchId) {
    redirect("/search");
  }

  return (
    <Suspense fallback={
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground font-medium">Đang chuẩn bị bảng giá và lịch sân...</p>
      </div>
    }>
      <BookingData pitchId={pitchId} />
    </Suspense>
  );
}
