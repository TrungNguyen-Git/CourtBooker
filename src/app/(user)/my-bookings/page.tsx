"use client"

import { useState } from "react"
import { CalendarDays, Clock, MapPin, CheckCircle2, XCircle, Loader2, QrCode, History } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// Dữ liệu placeholder để UI trông thật sự sinh động
// Sau khi tích hợp Clerk Auth, sẽ thay thế bằng dữ liệu thực từ Supabase
const MOCK_BOOKINGS: Array<{
  id: string
  venueName: string
  pitchName: string
  date: string
  startTime: string
  endTime: string
  status: BookingStatus
  totalPrice: number
  district: string
}> = [
  {
    id: "BK-2024-001",
    venueName: "Cụm Sân Chảo Lửa",
    pitchName: "Sân 5 - A1",
    date: "2024-11-20",
    startTime: "17:00",
    endTime: "18:00",
    status: "confirmed" as const,
    totalPrice: 350000,
    district: "Tân Bình",
  },
  {
    id: "BK-2024-002",
    venueName: "Elite Arena District 7",
    pitchName: "Sân 5 - VIP 1",
    date: "2024-11-22",
    startTime: "19:00",
    endTime: "20:00",
    status: "completed" as const,
    totalPrice: 450000,
    district: "Quận 7",
  },
  {
    id: "BK-2024-003",
    venueName: "Sân Football Pro Gò Vấp",
    pitchName: "Sân Gò Vấp VIP",
    date: "2024-11-25",
    startTime: "18:00",
    endTime: "19:00",
    status: "cancelled" as const,
    totalPrice: 250000,
    district: "Gò Vấp",
  },
]

type BookingStatus = "confirmed" | "completed" | "cancelled" | "check_in"

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string; icon: React.ReactNode }> = {
  confirmed: {
    label: "Đã xác nhận",
    color: "bg-blue-50 text-blue-600 border-blue-200",
    icon: <CheckCircle2 size={14} className="text-blue-500" />,
  },
  check_in: {
    label: "Đang đá",
    color: "bg-green-50 text-green-600 border-green-200",
    icon: <CheckCircle2 size={14} className="text-green-500" />,
  },
  completed: {
    label: "Hoàn thành",
    color: "bg-muted text-muted-foreground border-border",
    icon: <CheckCircle2 size={14} />,
  },
  cancelled: {
    label: "Đã hủy",
    color: "bg-red-50 text-red-500 border-red-200",
    icon: <XCircle size={14} className="text-red-500" />,
  },
}

export default function MyBookingsPage() {
  const [activeTab, setActiveTab] = useState<"upcoming" | "history">("upcoming")

  const upcoming = MOCK_BOOKINGS.filter(b => b.status === "confirmed" || b.status === "check_in")
  const history = MOCK_BOOKINGS.filter(b => b.status === "completed" || b.status === "cancelled")
  const displayList = activeTab === "upcoming" ? upcoming : history

  return (
    <main className="flex-1 w-full">
      {/* Header */}
      <section className="relative pt-28 pb-10 px-6 bg-gradient-to-br from-primary/5 via-background to-background">
        <div className="max-w-4xl mx-auto">
          <Badge variant="outline" className="text-primary border-primary/30 uppercase tracking-widest text-[10px] font-bold px-3 py-1 rounded-full mb-4">
            Tài khoản của tôi
          </Badge>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter mb-2">Lịch đặt sân</h1>
          <p className="text-muted-foreground">Quản lý toàn bộ lịch hẹn và lịch sử đặt sân của bạn.</p>
        </div>
      </section>

      <section className="py-8 px-6 max-w-4xl mx-auto">
        {/* Tabs */}
        <div className="flex items-center gap-2 p-1 bg-surface-container rounded-xl w-fit mb-8">
          <button
            onClick={() => setActiveTab("upcoming")}
            className={cn(
              "px-6 py-2 rounded-lg text-sm font-bold transition-all",
              activeTab === "upcoming" ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-on-background"
            )}
          >
            Sắp tới ({upcoming.length})
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={cn(
              "px-6 py-2 rounded-lg text-sm font-bold transition-all",
              activeTab === "history" ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-on-background"
            )}
          >
            Lịch sử ({history.length})
          </button>
        </div>

        {/* Danh sách Bookings */}
        {displayList.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-muted-foreground">
            <History size={64} className="opacity-10 mb-4" />
            <p className="font-medium">Chưa có lịch đặt sân nào.</p>
            <a href="/search" className="mt-4 text-primary font-bold hover:underline text-sm">Tìm sân ngay →</a>
          </div>
        ) : (
          <div className="space-y-4">
            {displayList.map((booking) => {
              const statusConfig = STATUS_CONFIG[booking.status] ?? STATUS_CONFIG.confirmed

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl border border-border/50 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col md:flex-row gap-6 items-start md:items-center"
                >
                  {/* Icon */}
                  <div className="shrink-0 w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <CalendarDays size={28} className="text-primary" />
                  </div>

                  {/* Thông tin */}
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-on-background text-lg">{booking.venueName}</h3>
                      <span className="text-muted-foreground text-sm">— {booking.pitchName}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        {new Date(booking.date).toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {booking.startTime} – {booking.endTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {booking.district}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <span className={cn("flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border", statusConfig.color)}>
                        {statusConfig.icon}
                        {statusConfig.label}
                      </span>
                      <span className="text-xs font-mono text-muted-foreground">{booking.id}</span>
                    </div>
                  </div>

                  {/* Giá + Nút */}
                  <div className="shrink-0 flex flex-col items-end gap-3">
                    <div className="text-2xl font-extrabold text-on-background">
                      {booking.totalPrice.toLocaleString("vi-VN")}
                      <span className="text-sm font-normal text-muted-foreground ml-1">đ</span>
                    </div>
                    {booking.status === "confirmed" && (
                      <Button size="sm" className="flex items-center gap-1.5 rounded-xl font-bold border-none bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all">
                        <QrCode size={14} /> Xem mã QR
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
