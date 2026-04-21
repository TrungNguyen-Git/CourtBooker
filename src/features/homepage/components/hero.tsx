/**
 * Thành phần Hero (Banner chính) của trang chủ.
 * Đã được tái cấu trúc để sử dụng SearchForm độc lập.
 */
"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { SearchForm } from "./search-form"
import { useUser } from "@clerk/nextjs"

export function Hero() {
  const { user, isSignedIn } = useUser()

  return (
    <section className="relative min-h-[700px] flex items-center justify-center overflow-hidden bg-surface-container-low">
      {/* Background Visual */}
      <div className="absolute inset-0 z-0">
        <Image
          className="object-cover opacity-20"
          alt="Pristine professional sports court"
          src="/homepage.png"
          fill
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-background/50 to-background"></div>
      </div>

      <div className="relative z-10 max-w-5xl w-full px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {isSignedIn && (
            <div className="mb-6 inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-bold text-sm border border-primary/20 backdrop-blur-sm">
              Chào mừng trở lại, {user.firstName || user.username}! 👋
            </div>
          )}
          <h1 className="text-6xl md:text-8xl font-extrabold tracking-tighter text-on-background mb-8">
            Tìm kiếm <span className="text-accent underline decoration-accent/30 underline-offset-8">sân chơi hoàn hảo</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-16 leading-relaxed">
            Cơ sở vật chất thể thao tiêu chuẩn chuyên nghiệp trong tầm tay bạn. Đặt sân ngay, chơi ngay với mạng lưới sân bãi được chọn lọc của chúng tôi.
          </p>
        </motion.div>

        {/* Gọi SearchForm component đã tách riêng */}
        <SearchForm />
      </div>
    </section>
  )
}
