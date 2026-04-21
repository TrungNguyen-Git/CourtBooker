import { Mail, Phone, MapPin, Globe, Share2 } from "lucide-react"
import Link from "next/link"
import { Separator as ShadcnSeparator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

export function Footer() {
  return (
    <footer className="bg-surface-container-low pt-24 pb-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="text-2xl font-extrabold tracking-tighter text-on-background mb-6 block">
              CourtBooker
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              Định nghĩa lại trải nghiệm đặt sân thể thao với các cơ sở cao cấp và công cụ năng động.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold text-on-surface mb-6 uppercase text-xs tracking-widest">Nền tảng</h4>
            <ul className="space-y-4">
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium">Tìm sân</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium flex items-center gap-2">Giá linh hoạt <Badge className="bg-primary/10 text-primary border-none text-[8px] px-1.5 py-0 h-4">PRO</Badge></Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium">Ứng dụng di động</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-on-surface mb-6 uppercase text-xs tracking-widest">Công ty</h4>
            <ul className="space-y-4">
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium">Về chúng tôi</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium">Đối tác</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium">Tuyển dụng</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-on-surface mb-6 uppercase text-xs tracking-widest">Pháp lý</h4>
            <ul className="space-y-4">
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium">Chính sách bảo mật</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium">Điều khoản dịch vụ</Link></li>
            </ul>
          </div>
        </div>

        <ShadcnSeparator className="bg-border/50 mb-8" />
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-muted-foreground text-xs font-medium">
            © 2024 CourtBooker. Bảo lưu mọi quyền.
          </p>
          <div className="flex items-center gap-8">
            <Link href="#" className="text-muted-foreground hover:text-on-background transition-colors text-xs font-medium">Instagram</Link>
            <Link href="#" className="text-muted-foreground hover:text-on-background transition-colors text-xs font-medium">Twitter</Link>
            <Link href="#" className="text-muted-foreground hover:text-on-background transition-colors text-xs font-medium">LinkedIn</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
