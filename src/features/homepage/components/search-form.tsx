/**
 * Thành phần Thanh tìm kiếm (SearchForm).
 * Đã tối ưu hóa: Lấy dữ liệu Quận và Loại sân động 100% từ Database.
 */
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Search, MapPin, Users, CalendarDays, ChevronDown, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { supabase } from "@/services/supabase/client"

interface SearchFormProps {
  initialArea?: string;
  initialType?: string;
  className?: string;
}

export function SearchForm({ initialArea, initialType, className = "" }: SearchFormProps) {
  const [area, setArea] = useState(initialArea || "Mọi khu vực")
  const [pitchType, setPitchType] = useState(initialType || "Tất cả các sân")
  const [categories, setCategories] = useState<string[]>([])
  const [districts, setDistricts] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function fetchData() {
      if (!supabase) return;
      
      // 1. Lấy danh sách Jenis Sân (Categories)
      const { data: catData } = await supabase.from("pitch_categories").select("name").order('name');
      if (catData) {
        setCategories(["Tất cả các sân", ...catData.map(c => c.name)]);
      }

      // 2. Lấy danh sách Quận (Districts) duy nhất từ bảng venues
      const { data: venueData } = await supabase.from("venues").select("district");
      if (venueData) {
        const uniqueDistricts = Array.from(new Set(venueData.map(v => v.district))).sort();
        setDistricts(uniqueDistricts);
      }
    }
    fetchData();
  }, []);

  const handleSearch = () => {
    setLoading(true);
    router.push(`/search?area=${encodeURIComponent(area === "Mọi khu vực" ? "" : area)}&type=${encodeURIComponent(pitchType === "Tất cả các sân" ? "" : pitchType)}`)
    setTimeout(() => setLoading(false), 1500);
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
      className={`glass-panel p-2 md:p-3 rounded-2xl md:rounded-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] flex flex-col md:grid md:grid-cols-2 lg:flex lg:flex-row items-stretch gap-2 md:gap-3 max-w-5xl mx-auto border border-white md:h-auto lg:h-24 ${className}`}
    >
      {/* Location Select (Districts) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex-1 flex items-center px-4 md:px-6 bg-card rounded-xl border border-border/50 hover:border-accent/30 transition-all group h-16 md:h-20 lg:h-full outline-none">
            <MapPin className="text-muted-foreground mr-3 group-hover:text-accent transition-colors shrink-0" size={20} />
            <div className="flex-1 text-left overflow-hidden">
              <label className="block text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-0.5">Chọn khu vực</label>
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-semibold text-on-background truncate">{area}</span>
                <ChevronDown size={14} className="text-muted-foreground group-hover:text-accent transition-colors" />
              </div>
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64 rounded-xl border-border/50 bg-white/95 backdrop-blur-xl shadow-2xl p-1.5 max-h-[300px] overflow-y-auto" align="start">
          <DropdownMenuItem onClick={() => setArea("Mọi khu vực")} className="rounded-lg py-3 px-4 font-medium">Mọi khu vực</DropdownMenuItem>
          {districts.map((d) => (
            <DropdownMenuItem 
              key={d}
              onClick={() => setArea(d)}
              className="focus:bg-primary focus:text-white rounded-lg transition-colors cursor-pointer py-3 px-4 font-medium"
            >
              {d}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Pitch Type Select (Categories) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex-1 flex items-center px-4 md:px-6 bg-card rounded-xl border border-border/50 hover:border-accent/30 transition-all group h-16 md:h-20 lg:h-full outline-none">
            <Users className="text-muted-foreground mr-3 group-hover:text-accent transition-colors shrink-0" size={20} />
            <div className="flex-1 text-left overflow-hidden">
              <label className="block text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-0.5">Loại sân</label>
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-semibold text-on-background truncate">{pitchType}</span>
                <ChevronDown size={14} className="text-muted-foreground group-hover:text-accent transition-colors" />
              </div>
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64 rounded-xl border-border/50 bg-white/95 backdrop-blur-xl shadow-2xl p-1.5" align="start">
          {categories.length > 0 ? (
            categories.map((type) => (
              <DropdownMenuItem 
                key={type}
                onClick={() => setPitchType(type)}
                className="focus:bg-primary focus:text-white rounded-lg transition-colors cursor-pointer py-3 px-4 font-medium"
              >
                {type}
              </DropdownMenuItem>
            ))
          ) : (
            <DropdownMenuItem disabled className="text-muted-foreground">Đang tải...</DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Ngày thi đấu */}
      <div className="flex-1 flex items-center px-4 md:px-6 bg-card rounded-xl border border-border/50 hover:border-accent/30 transition-all group h-16 md:h-20 lg:h-full">
        <CalendarDays className="text-muted-foreground mr-3 group-hover:text-accent transition-colors shrink-0" size={20} />
        <div className="flex-1 text-left">
          <label className="block text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-0.5 md:mb-1">Match Day</label>
          <Input
            type="date"
            defaultValue={new Date().toISOString().split('T')[0]}
            className="w-full bg-transparent border-none p-0 h-auto text-sm font-semibold focus:visible:ring-0 shadow-none scheme-light"
          />
        </div>
      </div>

      <Button 
        onClick={handleSearch}
        disabled={loading}
        className="cta-gradient text-white px-6 md:px-10 rounded-xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all text-base md:text-lg shadow-lg border-none h-16 md:h-20 lg:h-full self-stretch md:col-span-2 lg:col-auto"
      >
        {loading ? <Loader2 size={22} className="animate-spin" /> : <Search size={22} className="shrink-0" />}
        {loading ? "Searching..." : "Search Now"}
      </Button>
    </motion.div>
  )
}
