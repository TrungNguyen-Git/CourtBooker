/**
 * Cụm sân bóng nổi bật và phần Newsletter.
 * Chấp nhận 'pitches' từ Server Component để hiển thị dữ liệu thực.
 */
"use client"

import { motion } from "framer-motion"
import { ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PitchCard } from "@/features/pitch/components/pitch-card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

import { PitchInfo } from "@/types"

interface FeaturedSectionProps {
  pitches: PitchInfo[];
}

export function FeaturedSection({ pitches }: FeaturedSectionProps) {
  return (
    <section className="py-20 md:py-32 px-4 md:px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-16 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="outline" className="text-primary border-primary/30 uppercase tracking-widest text-[10px] font-bold px-3 py-1 rounded-full">Danh sách chọn lọc</Badge>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tighter text-on-background mb-4">
            Cụm sân nổi bật
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Các cơ sở cao cấp được chọn lọc kỹ lưỡng cho trải nghiệm thể thao đỉnh cao. Trang thiết bị hiện đại và tiện nghi tiêu chuẩn quốc tế.
          </p>
        </motion.div>
        <Button variant="link" className="text-primary font-bold flex items-center gap-2 group p-0 text-base md:text-lg hover:no-underline w-fit">
          Xem tất cả sân
          <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
        {pitches.map((pitch, index) => (
          <motion.div
            key={pitch.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <PitchCard pitch={pitch} />
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/**
 * Hiệu ứng Skeleton cho FeaturedSection trong lúc chờ Stream dữ liệu.
 */
export function FeaturedSkeleton() {
  return (
    <section className="py-20 md:py-32 px-4 md:px-6 max-w-7xl mx-auto animate-pulse">
       <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-16 gap-6">
          <div className="space-y-4">
             <Skeleton className="h-6 w-32 rounded-full" />
             <Skeleton className="h-10 w-64 md:w-96 rounded-lg" />
             <Skeleton className="h-4 w-full md:w-[600px] rounded" />
          </div>
       </div>
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-4">
               <Skeleton className="aspect-16/10 w-full rounded-3xl" />
               <Skeleton className="h-6 w-3/4 rounded" />
               <Skeleton className="h-4 w-1/2 rounded" />
            </div>
          ))}
       </div>
    </section>
  )
}

export function NewsletterSection() {
  return (
    <section className="mb-16 md:mb-24 px-4 md:px-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="bg-black/95 dark:bg-zinc-900 rounded-[2rem] md:rounded-4xl p-8 md:p-16 lg:p-24 relative overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.15)]"
      >
        <div className="relative z-10 max-w-4xl text-center md:text-left">
          <Badge className="bg-primary/20 text-primary border-none mb-6 px-4 py-1.5 rounded-full font-bold text-xs uppercase tracking-widest leading-none">Hợp tác với chúng tôi</Badge>
          <h2 className="text-white text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter mb-6 md:mb-8 leading-[1.1]">
            Đưa cụm sân của bạn lên PitchPerfect.
          </h2>
          <p className="text-white/60 text-lg md:text-xl mb-8 md:mb-12 max-w-2xl leading-relaxed">
            Gia nhập cùng hơn 500 cơ sở cao cấp đang quản lý đặt sân với bộ công cụ chuyên nghiệp của chúng tôi. Tối đa hóa doanh thu và giảm thiểu thời gian trống.
          </p>
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center max-w-xl">
            <Input 
              type="email" 
              placeholder="Nhập email công việc của bạn" 
              className="bg-white/10 border-white/20 text-white placeholder:text-white/40 h-14 rounded-xl px-6 focus-visible:ring-primary focus-visible:border-primary border-2"
            />
            <Button className="cta-gradient text-white px-8 h-14 rounded-xl font-bold text-lg shadow-2xl hover:scale-105 active:scale-95 duration-300 border-none shrink-0">
              Bắt đầu ngay
            </Button>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
