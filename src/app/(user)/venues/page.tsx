import { Suspense } from "react"
import { PitchCard } from "@/features/pitch/components/pitch-card"
import { PitchService } from "@/services/pitch.service"
import { Building2, MapPin, Star, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { supabase } from "@/services/supabase/client"

// Lấy danh sách tất cả Venues (Cụm sân) từ DB
async function VenuesList() {
  let venues: any[] = []

  try {
    if (supabase) {
      const { data, error } = await supabase
        .from("venues")
        .select(`*, pitches(count)`)
        .order("rating", { ascending: false })

      if (!error && data) venues = data
    }
  } catch (e) {
    console.error("VenuesList error:", e)
  }

  if (venues.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
        <Building2 size={64} className="opacity-10 mb-4" />
        <p className="font-medium">Chưa có cụm sân nào trong hệ thống.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {venues.map((venue, i) => (
        <div
          key={venue.id}
          className="group relative bg-white rounded-3xl overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_40px_rgba(0,0,0,0.12)] transition-all duration-500 hover:-translate-y-2 border border-border/30"
        >
          {/* Ảnh bìa cụm sân */}
          <div className="relative h-52 overflow-hidden">
            <img
              src={venue.image_url || "https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800"}
              alt={venue.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

            {/* Badge Rating */}
            <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md text-white py-1 px-2.5 rounded-full flex items-center gap-1">
              <Star size={12} className="fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-bold">{venue.rating}</span>
            </div>

            {/* Tên cụm sân ở dưới ảnh */}
            <div className="absolute bottom-4 left-4">
              <h3 className="text-xl font-extrabold text-white tracking-tight">{venue.name}</h3>
              <div className="flex items-center gap-1 text-white/80 text-sm mt-1">
                <MapPin size={13} />
                <span>{venue.district}</span>
              </div>
            </div>
          </div>

          {/* Thông tin & Tiện ích */}
          <div className="p-5">
            <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
              {venue.description || "Cơ sở thể thao chất lượng cao, trang thiết bị hiện đại."}
            </p>

            {/* Danh sách tiện ích */}
            <div className="flex flex-wrap gap-2 mb-5">
              {(venue.amenities || []).slice(0, 4).map((a: string) => (
                <Badge
                  key={a}
                  variant="outline"
                  className="text-xs rounded-full border-primary/20 text-primary/80 capitalize"
                >
                  {a}
                </Badge>
              ))}
            </div>

            <a
              href={`/search?area=${encodeURIComponent(venue.district)}`}
              className="w-full flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary text-primary hover:text-white font-bold py-2.5 rounded-xl transition-all duration-300 text-sm"
            >
              <Building2 size={16} />
              Xem các sân tại đây
            </a>
          </div>
        </div>
      ))}
    </div>
  )
}

function VenuesSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-4">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
      <p className="animate-pulse font-medium">Đang tải danh sách cụm sân...</p>
    </div>
  )
}

export default function VenuesPage() {
  return (
    <main className="flex-1 w-full">
      {/* Hero Header */}
      <section className="relative pt-28 pb-16 px-6 bg-gradient-to-br from-primary/5 via-background to-background overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="max-w-7xl mx-auto relative z-10">
          <Badge variant="outline" className="text-primary border-primary/30 uppercase tracking-widest text-[10px] font-bold px-3 py-1 rounded-full mb-4">
            Hệ thống sân bóng
          </Badge>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-on-background mb-4">
            Mạng lưới <span className="text-primary">Cụm sân</span> của chúng tôi
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Hơn 10 tổ hợp thể thao trải dài khắp TP.HCM, phục vụ mọi nhu cầu thi đấu của bạn từ sân 5 đến sân 11.
          </p>
        </div>
      </section>

      {/* Danh sách Cụm sân */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <Suspense fallback={<VenuesSkeleton />}>
          <VenuesList />
        </Suspense>
      </section>
    </main>
  )
}
