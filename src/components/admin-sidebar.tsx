"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Package, ShoppingCart, Users, BarChart3, FileText, Settings, MessageSquare, Bell, LogOut, ChevronLeft, ChevronRight, Leaf, Image } from 'lucide-react'
import { cn } from "@/lib/utils"

// Định nghĩa kiểu dữ liệu cho một mục Menu
type SidebarItem = {
  title: string
  href: string
  icon: React.ReactNode
  submenu?: { title: string; href: string }[]
}

export function AdminSidebar() {
  const pathname = usePathname()

  // Tôi sử dụng useState trực tiếp ở đây thay vì Context để file chạy được luôn mà không bị lỗi thiếu file Context
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null)

  // 1. Lắng nghe thay đổi kích thước màn hình
  useEffect(() => {
    const checkMobile = () => {
      setCollapsed(window.innerWidth < 1024) // Dưới 1024px thì tự động thu gọn menu
      setMobileOpen(false)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  // 2. Định nghĩa cấu trúc Menu
  const sidebarItems: SidebarItem[] = [
    {
      title: "Tổng quan",
      href: "/admin",
      icon: <LayoutDashboard className="h-5 w-5" />,
      submenu: [
        { title: "Trang chủ", href: "/admin/homepage" },
        { title: "Giới thiệu", href: "/admin/about" },
        { title: "Đơn hàng", href: "/admin/orders" },
      ],
    },
    {
      title: "Sản phẩm",
      href: "/admin/product",
      icon: <Package className="h-5 w-5" />,
      submenu: [
        { title: "Thêm sản phẩm", href: "/admin/product/new" },
        { title: "Danh mục", href: "/admin/product/categories" },
      ],
    },
    {
      title: "Bài viết",
      href: "/admin/blog",
      icon: <FileText className="h-5 w-5" />,
      submenu: [
        { title: "Thêm bài viết", href: "/admin/blog/new" },
        { title: "Thẻ", href: "/admin/blog/tag" },
      ],
    },
    {
      title: "Khách hàng liên hệ",
      href: "/admin/contact",
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: "Kho ảnh",
      href: "/admin/image-storage",
      icon: <Image className="h-5 w-5" />,
    },
  ]

  // 3. Logic Đóng/Mở Submenu
  const toggleSubmenu = (title: string) => {
    if (openSubmenu === title) {
      setOpenSubmenu(null)
    } else {
      setOpenSubmenu(title)
    }
  }

  // 4. Kiểm tra xem route hiện tại có đang được focus hay không
  const isActive = (href: string) => {
    return pathname === href || pathname?.startsWith(`${href}/`)
  }

  // 5. Kiểm tra nếu có mục con (submenu) nào đang active thì cha cũng phải active
  const hasActiveChild = (item: SidebarItem) => {
    return item.submenu?.some((subitem) => isActive(subitem.href)) ?? false
  }

  return (
    <>
      {/* 6. Lớp nền mờ (Overlay) ở Mobile: Khi mở menu che tối màn hình */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* 7. Nút Toggle mở Menu ở góc màn hình Mobile */}
      <button
        onClick={() => setMobileOpen(true)}
        className="z-90 fixed left-4 top-4 flex h-10 w-10 items-center justify-center rounded-md bg-green-600 text-white shadow-md lg:hidden"
        aria-label="Open sidebar"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* 8. Bản thể chính của Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-100 flex w-64 flex-col bg-white shadow-xl transition-all duration-300 ease-in-out",
          collapsed && !mobileOpen ? "w-20" : "w-64", // Thu gọn width thành 20 nếu state = collapsed
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0" // Trượt ngang (Slide) trên mobile
        )}
      >
        {/* Phần Logo & Header */}
        <div className="flex h-16 items-center justify-between border-b px-4">
          <Link href="/" className="hover:text-green-400 flex items-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-white">
              <Leaf className="h-5 w-5" />
            </div>
            {(!collapsed || mobileOpen) && <span className="ml-2 text-lg font-bold text-green-600">Trang quản lý</span>}
          </Link>

          {/* Nút thu gọn menu cho Desktop */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-md p-1.5 text-gray-500 hover:bg-gray-100 lg:block"
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>

          {/* Nút đóng menu khi ở giao diện Mobile */}
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>

        {/* Khung danh sách Link điều hướng */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-1">
            {sidebarItems.map((item) => (
              <li key={item.title}>
                {item.submenu ? (
                  // Render nếu mục này có Submenu (Mục lục cha con)
                  <div>
                    <button
                      onClick={() => toggleSubmenu(item.title)}
                      className={cn(
                        "flex w-full items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        (pathname === item.href || hasActiveChild(item))
                          ? "bg-green-50 text-green-600"
                          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900",
                      )}
                    >
                      <span className="flex items-center">
                        {item.icon}
                        {(!collapsed || mobileOpen) && (
                          <Link
                            href={item.href}
                            className="ml-3"
                            onClick={(e) => e.stopPropagation()} // Ngăn việc nhấn vào Link bị trigger hàm toggle menu
                          >
                            {item.title}
                          </Link>
                        )}
                      </span>
                      {/* Biểu tượng mũi tên thả xuống */}
                      {(!collapsed || mobileOpen) && (
                        <ChevronRight
                          className={cn(
                            "ml-auto h-4 w-4 transition-transform",
                            (openSubmenu === item.title || hasActiveChild(item)) && "rotate-90",
                          )}
                        />
                      )}
                    </button>

                    {/* Các link con (Sub-items) bên trong */}
                    {(openSubmenu === item.title || hasActiveChild(item)) && (!collapsed || mobileOpen) && (
                      <ul className="mt-1 space-y-1 pl-10">
                        {item.submenu?.map((subitem) => (
                          <li key={subitem.title}>
                            <Link
                              href={subitem.href}
                              className={cn(
                                "block rounded-md px-3 py-2 text-sm font-medium transition-colors",
                                isActive(subitem.href)
                                  ? "bg-green-50 text-green-600" // Đổi màu xanh nếu đang xem trang này
                                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900",
                              )}
                            >
                              {subitem.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  // Render nếu mục này KHÔNG có Submenu (Link thông thường)
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      isActive(item.href)
                        ? "bg-green-50 text-green-600"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    )}
                  >
                    {item.icon}
                    {(!collapsed || mobileOpen) && <span className="ml-3">{item.title}</span>}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  )
}
