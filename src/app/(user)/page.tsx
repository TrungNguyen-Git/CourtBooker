/**
 * Trang chủ của CourtBooker.
 * Hiển thị Hero search, cụm sân nổi bật và thông tin giới thiệu.
 * Đã được chuyển sang Server Component để fetch dữ liệu thực từ DB.
 */
import { Suspense } from "react";
import { Hero } from "@/features/homepage/components/hero";
import { FeaturedSection, NewsletterSection, FeaturedSkeleton } from "@/components/sections/featured";
import { PitchService } from "@/services/pitch.service";

async function FeaturedSectionData() {
  // Fetch dữ liệu thực từ PitchService
  const featuredPitches = await PitchService.getFeaturedPitches();
  
  return <FeaturedSection pitches={featuredPitches} />;
}

export default function Home() {
  return (
    <main className="flex-1 w-full">
      <Hero />
      
      {/* Sử dụng Suspense để kĩ thuật Streaming dữ liệu thật từ DB */}
      <Suspense fallback={<FeaturedSkeleton />}>
        <FeaturedSectionData />
      </Suspense>

      <NewsletterSection />
    </main>
  );
}
