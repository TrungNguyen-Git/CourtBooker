"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, Calendar, MapPin, Settings, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { UserButton } from "@clerk/nextjs"

const ADMIN_NAV = [
  { label: "Tổng quan", href: "/admin", icon: LayoutDashboard },
  { label: "Quản lý Cụm sân", href: "/admin/venues", icon: MapPin },
  { label: "Lịch đặt", href: "/admin/bookings", icon: Calendar },
  { label: "Người dùng", href: "/admin/users", icon: Users },
  { label: "Cài đặt", href: "/admin/settings", icon: Settings },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-surface-container-low flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-border/50 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border/50">
          <Link href="/admin" className="text-xl font-extrabold text-primary tracking-tight">
            Admin Portal
          </Link>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          {ADMIN_NAV.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors font-medium text-sm",
                  isActive
                    ? "bg-primary/10 text-primary font-bold"
                    : "text-muted-foreground hover:bg-surface-container-highest hover:text-on-background"
                )}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-on-surface">
            <UserButton />
            <span>Admin</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Top Header Mobile (optional, placeholder for now) */}
        <header className="h-16 bg-white border-b border-border/50 md:hidden flex items-center px-4 justify-between">
          <span className="font-extrabold text-primary">Admin</span>
          <UserButton />
        </header>
        
        <div className="p-6 md:p-8 flex-1 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
