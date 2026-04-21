import { Suspense } from "react"
import { PitchCard } from "@/features/pitch/components/pitch-card"
import { Separator } from "@/components/ui/separator"
import { SearchForm } from "@/features/homepage/components/search-form"
import { PitchService } from "@/services/pitch.service"
import { Loader2, SearchX } from "lucide-react"
import Image from "next/image"

async function SearchResults({ area, type }: { area: string, type: string }) {
  // GỌI DỮ LIỆU THỰC TỪ SUPABASE
  const pitches = await PitchService.searchPitches(area, type);

  if (pitches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 bg-surface-container-low rounded-3xl border border-dashed border-border">
        <SearchX size={64} className="text-muted-foreground mb-4 opacity-20" />
        <h3 className="text-2xl font-bold mb-2">Không tìm thấy sân phù hợp</h3>
        <p className="text-muted-foreground max-w-md text-center px-6">
          Rất tiếc, hiện tại không có sân nào khớp với lựa chọn của bạn tại <strong>{area}</strong>. 
          Vui lòng thử thay đổi khu vực hoặc loại sân khác.
        </p>
      </div>
    );
  }

  // Phân bổ dữ liệu thật
  const matchedPitches = pitches; 

  return (
    <>
      {/* Header Kết Quả */}
      <div className="bg-surface-container-low p-8 rounded-3xl border border-border/50">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tighter mb-2">Kết quả tìm kiếm</h1>
        <p className="text-muted-foreground text-lg">
          Tìm thấy <span className="font-bold text-on-surface">{matchedPitches.length} sân</span> cho 
          <span className="font-bold text-on-surface"> {type}</span> tại <span className="font-bold text-on-surface">{area}</span>
        </p>
      </div>

      {/* Danh Sách Kết Quả Thực */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 shrink-0">
          {matchedPitches.map(pitch => (
            <PitchCard 
              key={pitch.id}
              pitch={pitch}
              variant="compact"
              href={`/booking?pitchId=${pitch.id}`}
            />
          ))}
        </div>
      </div>

      <Separator className="my-12 bg-border/50" />

      {/* Gợi ý thêm nếu cần (Hiện tại hiển thị tất cả là matched) */}
      <div className="bg-primary/5 p-8 rounded-3xl border border-primary/10">
        <h2 className="text-2xl font-bold tracking-tighter mb-2">Lời khuyên cho bạn</h2>
        <p className="text-muted-foreground text-sm">
          Hãy đặt sân sớm trước ít nhất 2 ngày để giữ được khung giờ vàng (17:00 - 20:00).
        </p>
      </div>
    </>
  )
}

function SearchSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-4">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
      <p className="font-medium animate-pulse">Đang tìm kiếm sân bóng tốt nhất...</p>
    </div>
  )
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ area?: string, type?: string }> }) {
  const params = await searchParams;
  const area = params.area || "Mọi khu vực"
  const type = params.type || "Tất cả các sân"

  return (
    <main className="flex-1 w-full flex flex-col">
      <div className="relative pt-24 pb-12 px-6 bg-surface-container-low overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            className="object-cover opacity-10"
            alt="Sports court background"
            src="/homepage.png"
            fill
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-linear-to-b from-transparent via-background/20 to-background"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <SearchForm initialArea={area} initialType={type} />
        </div>
      </div>
      
      <div className="py-12 px-6 w-full max-w-7xl mx-auto space-y-12">
        <Suspense fallback={<SearchSkeleton />} key={`${area}-${type}`}>
          <SearchResults area={area} type={type} />
        </Suspense>
      </div>
    </main>
  )
}
