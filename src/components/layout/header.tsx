"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  SignInButton,
  SignUpButton,
  UserButton,
  useUser
} from '@clerk/nextjs'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { User, LogOut, Settings, CreditCard, Menu } from "lucide-react"

// Tự động thêm đường dẫn phù hợp với ứng dụng PitchPerfect theo ngữ cảnh dự án
const NAV_LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/search", label: "Tìm sân" },
  { href: "/venues", label: "Cụm sân" },
  { href: "/my-bookings", label: "Lịch đặt của tôi" },
  { href: "/support", label: "Hỗ trợ" },
]

export function Header() {
  const pathname = usePathname()
  const { isSignedIn, isLoaded } = useUser()

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md shadow-[0_1px_0_0_rgba(0,0,0,0.05)] transition-all">
      <div className="flex items-center justify-between px-4 md:px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-4">
          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden text-on-background cursor-pointer outline-none">
                <Menu size={24} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] border-none bg-white/95 backdrop-blur-xl font-sans">
              <SheetHeader className="text-left mb-8">
                <SheetTitle className="text-2xl font-extrabold tracking-tighter text-primary">CourtBooker</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-2">
                {NAV_LINKS.map((link) => {
                  // Cài đặt Active State động dựa vào pathname
                  const isActive = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href))
                  
                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      className={cn(
                        "text-lg font-heading tracking-tight transition-all duration-300 px-4 py-3 rounded-2xl flex items-center",
                        isActive 
                          ? "bg-primary/10 text-primary font-bold shadow-sm translate-x-2" // Nổi chữ và thụt vào trong khi Mobile active
                          : "text-muted-foreground hover:text-primary hover:bg-surface-container-low hover:translate-x-1"
                      )}
                    >
                      {link.label}
                    </Link>
                  )
                })}
              </nav>
            </SheetContent>
          </Sheet>

          <Link href="/" className="text-2xl font-extrabold tracking-tighter text-on-background">
            CourtBooker
          </Link>
        </div>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            // Cài đặt Active State động dựa vào pathname
            const isActive = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href))

            return (
              <Link
                key={link.label}
                href={link.href}
                className={cn(
                  "font-heading tracking-tight transition-all duration-300 relative py-1 group",
                  isActive 
                    ? "text-primary font-bold scale-105" // Phóng to nhẹ và làm đậm chữ đang được chọn
                    : "text-muted-foreground hover:text-primary font-medium"
                )}
              >
                {link.label}
                
                {/* Dấu gạch chân highlight rực sáng khi Active */}
                {isActive && (
                  <span className="absolute -bottom-1.5 left-0 w-full h-[4px] bg-primary rounded-full shadow-[0_2px_10px_rgba(34,197,94,0.5)]" />
                )}
                
                {/* Dấu gạch chân xuất hiện Animation khi Hover (Không Active) */}
                {!isActive && (
                  <span className="absolute -bottom-1.5 left-0 w-0 h-[3px] bg-primary/40 rounded-full transition-all duration-300 group-hover:w-full" />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2 md:gap-4">
          {isLoaded && !isSignedIn && (
            <>
              <Link href="/sign-in">
                <Button variant="ghost" className="font-bold">Đăng nhập</Button>
              </Link>
              <Link href="/sign-up">
                <Button className="cta-gradient text-white">Đăng ký</Button>
              </Link>
            </>
          )}
          {isLoaded && isSignedIn && (
            <UserButton 
              appearance={{
                elements: {
                  avatarBox: "h-9 w-9 border border-primary/20",
                }
              }}
            />
          )}

          <Link href="/search" className="hidden sm:block">
            <Button className="cta-gradient text-white px-4 md:px-6 py-2 md:py-2.5 rounded-lg font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 border-none text-sm md:text-base">
              Đặt sân ngay
            </Button>
          </Link>
        </div>
      </div>
    </header>
  )
}
