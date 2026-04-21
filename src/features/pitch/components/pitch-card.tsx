/**
 * Thành phần hiển thị thông tin tóm tắt của một sân (Card).
 * Đã cập nhật để hiển thị thông tin từ mô hình Database Venues -> Pitches.
 */
"use client"

import { motion } from "framer-motion"
import { MapPin, Star, ShieldCheck, Wifi, Car, ShowerHead, CheckCircle2, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog"

import { PitchInfo } from "@/types"

const AMENITY_DETAILS: Record<string, { icon: React.ReactNode, label: string }> = {
  wifi: { icon: <Wifi size={14} />, label: "Wifi tốc độ cao" },
  parking: { icon: <Car size={14} />, label: "Bãi đỗ xe miễn phí" },
  shower: { icon: <ShowerHead size={14} />, label: "Phòng tắm & thay đồ" },
}

interface PitchCardProps {
  pitch: PitchInfo
  variant?: "default" | "compact"
  href?: string
}

export function PitchCard({ pitch, variant = "default", href }: PitchCardProps) {
  const { title, pitchName, location, price, image, verified, amenities, rating, reviewCount, description } = pitch;
  const isCompact = variant === "compact";
  const router = useRouter();

  const handleInteraction = () => {
    if (href) {
      router.push(href);
    }
  };

  return (
    <Dialog>
      <motion.div
        whileHover={{ y: -8 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        onClick={handleInteraction}
      >
        <Card className={cn(
          "overflow-hidden border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-3xl group cursor-pointer",
          isCompact && "shadow-sm border border-transparent hover:border-primary/20"
        )}>
          <div className="relative overflow-hidden">
            <AspectRatio ratio={16 / 10}>
              <img 
                src={image} 
                alt={title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </AspectRatio>
            {verified && (
              <Badge className="absolute top-4 left-4 bg-white/90 backdrop-blur-md text-primary hover:bg-white border-none py-1.5 px-3 rounded-full flex items-center gap-1.5 shadow-sm">
                <ShieldCheck size={14} className="fill-primary/10" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Xác minh</span>
              </Badge>
            )}
            <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md text-white py-1 px-2.5 rounded-full flex items-center gap-1">
              <Star size={12} className="fill-yellow-400 text-yellow-400" />
              <span className="text-[10px] font-bold">{rating}</span>
            </div>
          </div>
          
          <CardContent className={cn("p-6", isCompact && "p-4 md:p-5")}>
            <div className="flex flex-col mb-2">
              <h3 className={cn(
                "text-xl font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1",
                isCompact && "text-lg"
              )}>{title}</h3>
              {pitchName && <span className="text-xs font-semibold text-primary/70">{pitchName}</span>}
            </div>
            <div className="flex items-center text-muted-foreground mb-4">
              <MapPin size={16} className="mr-1.5 shrink-0" />
              <span className={cn("text-sm font-medium line-clamp-1", isCompact && "text-xs")}>{location}</span>
            </div>
            
            <div className="flex items-center gap-3">
              {amenities.map(amenity => (
                <Tooltip key={amenity}>
                  <TooltipTrigger asChild>
                    <button className="flex items-center justify-center w-8 h-8 rounded-full bg-surface-container text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors cursor-help outline-none border-none">
                      {AMENITY_DETAILS[amenity]?.icon || <CheckCircle2 size={14} />}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-black text-white text-[10px] font-bold uppercase tracking-widest border-none px-3 py-1.5">
                    {AMENITY_DETAILS[amenity]?.label || amenity}
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </CardContent>

          <CardFooter className={cn(
            "p-6 pt-4 flex items-center justify-between border-t border-surface-container/50 bg-secondary/5",
            isCompact && "p-4 md:p-5 pt-3"
          )}>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold text-muted-foreground block tracking-wider mb-1">Giá thuê</span>
              <span className={cn(
                "text-2xl font-extrabold text-on-background leading-none",
                isCompact && "text-xl"
              )}>{price}<span className="text-sm font-normal text-muted-foreground ml-1">đ/h</span></span>
            </div>
            {!href && (
              <DialogTrigger asChild>
                <Button className="bg-foreground text-background rounded-xl font-bold hover:bg-foreground/90 transition-all border-none cursor-pointer outline-none shadow-sm hover:shadow-md px-5">
                  Chi tiết
                </Button>
              </DialogTrigger>
            )}
            {href && (
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <ArrowRight size={16} />
              </div>
            )}
          </CardFooter>
        </Card>
      </motion.div>

      <DialogContent className="max-w-2xl rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
        <div className="relative h-64 md:h-80 overflow-hidden">
          <img src={image} alt={title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <Badge className="bg-primary text-white border-none mb-3">Sân bóng tiêu chuẩn</Badge>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tighter leading-none mb-2">{title}</h2>
            {pitchName && <p className="text-white/90 font-bold mb-2">{pitchName}</p>}
            <div className="flex items-center text-white/80 gap-2">
              <MapPin size={16} />
              <span className="text-sm font-medium">{location}</span>
            </div>
          </div>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Mô tả chi tiết</h3>
              <p className="text-on-surface leading-relaxed mb-6 italic text-sm">
                {description || `Trải nghiệm không gian thể thao chuyên nghiệp tại ${title}. Sân bóng được đầu tư bài bản với mặt cỏ chất lượng, hệ thống ánh sáng chuẩn thi đấu.`}
              </p>
              
              <div className="space-y-3">
                {amenities.map(feature => (
                  <div key={feature} className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                    <CheckCircle2 size={16} className="text-primary" />
                    <span className="capitalize">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface-container rounded-2xl p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Giá & Đánh giá</h3>
              <div className="text-3xl font-black text-on-background mb-1">
                {price} <span className="text-sm font-normal text-muted-foreground">đ / giờ</span>
              </div>
              <div className="flex items-center gap-2 mb-6">
                <div className="flex text-yellow-400">
                  <Star size={14} className="fill-current" />
                  <Star size={14} className="fill-current" />
                  <Star size={14} className="fill-current" />
                  <Star size={14} className="fill-current" />
                  <Star size={14} className="fill-current" />
                </div>
                <span className="text-xs font-bold text-muted-foreground">({reviewCount} nhận xét)</span>
              </div>
              <Button className="w-full cta-gradient text-white py-6 rounded-xl font-bold shadow-lg border-none" onClick={handleInteraction}>
                {href ? "Đặt ngay" : "Xem lịch sân"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
