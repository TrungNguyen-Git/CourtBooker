/**
 * Layout cho các trang giao diện công khai (khách hàng).
 * Bao gồm Header và Footer dùng chung.
 */
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col min-h-screen bg-background text-on-background font-body">
      <Header />
      {children}
      <Footer />
    </div>
  )
}
