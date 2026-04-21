import { supabase } from "./supabase/client";
import { PitchInfo } from "@/types";

/**
 * Service quản lý Truy vấn Sân bóng (Thiết kế Enterprise).
 * Kết hợp thông tin từ Venues, Pitches và Categories.
 */
export class PitchService {

  private static mapToPitchInfo(item: any): PitchInfo {
    const venue = item.venues;
    const category = item.pitch_categories;

    return {
      id: item.id,
      title: venue?.name || "Cụm sân",
      pitchName: item.name,
      location: venue?.address || "Đang cập nhật",
      district: venue?.district || "Hồ Chí Minh",
      price: category?.base_price
        ? new Intl.NumberFormat('vi-VN').format(category.base_price)
        : "0",
      image: venue?.image_url || "https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=600",
      verified: (venue?.rating || 0) >= 4.5,
      amenities: venue?.amenities || [],
      rating: venue?.rating || 4.5,
      reviewCount: venue?.review_count || 0,
      description: item.description || venue?.description || ""
    };
  }

  /**
   * Bộ dữ liệu giả (Mock Data).
   */
  private static MOCK_PITCHES: PitchInfo[] = [
    {
      id: "p1",
      title: "Cụm Sân Chảo Lửa",
      pitchName: "Sân 5 - A1",
      location: "30 Phan Thúc Duyện, Phường 4, Tân Bình",
      district: "Tân Bình",
      price: "350.000",
      image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800",
      verified: true,
      amenities: ["wifi", "parking", "shower"],
      rating: 4.8,
      reviewCount: 125,
      description: "Hệ thống sân bóng đá cỏ nhân tạo hiện đại bậc nhất khu vực Tân Bình, không gian thoáng đãng."
    },
    {
      id: "p2",
      title: "Elite Arena District 7",
      pitchName: "Sân 7 - VIP 1",
      location: "Lê Văn Lương, Tân Phong, Quận 7",
      district: "Quận 7",
      price: "450.000",
      image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800",
      verified: true,
      amenities: ["parking", "shower"],
      rating: 4.9,
      reviewCount: 89,
      description: "Sân bóng tiêu chuẩn quốc tế với mặt cỏ nhập khẩu, phục vụ các giải đấu phong trào cao cấp."
    },
    {
      id: "p3",
      title: "Sân Football Pro Gò Vấp",
      pitchName: "Sân 5 - Số 1",
      location: "12 Phan Huy Ích, Gò Vấp",
      district: "Gò Vấp",
      price: "280.000",
      image: "https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=800",
      verified: false,
      amenities: ["parking"],
      rating: 4.2,
      reviewCount: 45,
      description: "Địa điểm quen thuộc của cộng đồng anh em yêu bóng đá Gò Vấp, giá cả hợp lý."
    },
    {
      id: "p4",
      title: "Cụm Sân Đại học Y Dược",
      pitchName: "Sân 5 - Khu B",
      location: "Đặng Văn Bi, Bình Thọ, Thủ Đức",
      district: "Thủ Đức",
      price: "320.000",
      image: "https://images.unsplash.com/photo-1459865264687-595d652de67e?q=80&w=800",
      verified: true,
      amenities: ["wifi", "parking"],
      rating: 4.6,
      reviewCount: 210,
      description: "Sân sạch đẹp, nằm ở khu trung tâm Thủ Đức, thuận tiện di chuyển."
    },
    {
      id: "p5",
      title: "Sân bóng D3 Quận 4",
      pitchName: "Sân 11 - Chuẩn",
      location: "Đường số 48, Phường 3, Quận 4",
      district: "Quận 4",
      price: "1.200.000",
      image: "https://images.unsplash.com/photo-1459865264687-595d652de67e?q=80&w=800",
      verified: true,
      amenities: ["parking", "shower", "wifi"],
      rating: 4.7,
      reviewCount: 34,
      description: "Sân 11 người hiếm hoi tại Quận 4 với dàn đèn LED tiêu chuẩn thi đấu ban đêm."
    },
    {
      id: "p6",
      title: "Sport Plus Tân Phú",
      pitchName: "Sân 5 - Nổi bật",
      location: "Trịnh Đình Thảo, Hòa Thạnh, Tân Phú",
      district: "Tân Phú",
      price: "300.000",
      image: "https://images.unsplash.com/photo-1518604666860-9ed391f76460?q=80&w=800",
      verified: true,
      amenities: ["parking", "shower"],
      rating: 4.5,
      reviewCount: 156,
      description: "Khu phức hợp thể thao hiện đại, đội ngũ nhân viên thân thiện và hỗ trợ nhiệt tình."
    }
  ];

  /**
   * Helper mô phỏng fetch API với độ trễ.
   */
  private static async simulateFetch<T>(data: T, delay: number = 1000): Promise<T> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(data);
      }, delay);
    });
  }

  /**
   * Tìm kiếm sân bóng chuyên sâu (Sử dụng Dữ liệu giả).
   */
  static async searchPitches(area: string, type: string): Promise<PitchInfo[]> {
    // try {
    //   if (!supabase) return [];

    //   const query = supabase
    //     .from("pitches")
    //     .select(`
    //       *,
    //       venues (*),
    //       pitch_categories (*)
    //     `);
    console.log(`PitchService.searchPitches called with area: ${area}, type: ${type}`);

    // Lọc dữ liệu giả
    let results = [...this.MOCK_PITCHES];

    if (area && area !== "Mọi khu vực") {
      results = results.filter(p => p.district.toLowerCase().includes(area.toLowerCase()));
    }

    if (type && type !== "Tất cả các sân") {
      // Vì mockup hiện tại chưa có field type cụ thể, ta giả lập tìm kiếm trong pitchName hoặc title
      results = results.filter(p =>
        p.pitchName?.toLowerCase().includes(type.toLowerCase()) ||
        p.title.toLowerCase().includes(type.toLowerCase())
      );
    }

    // Trả về toàn bộ nếu lọc không ra gì hoặc trả về results thực tế
    const finalResults = results.length > 0 ? results : this.MOCK_PITCHES.slice(0, 3);

    return this.simulateFetch(finalResults, 1200);
  }

  /**
   * Lấy danh sách sân bóng nổi bật ở Trang Chủ.
   */
  static async getFeaturedPitches(): Promise<PitchInfo[]> {
    // try {
    //   if (!supabase) return [];

    //   const { data, error } = await supabase
    //     .from("pitches")
    //     .select(`
    //       *,
    //       venues (*),
    //       pitch_categories (*)
    //     `)
    //     .eq('status', 'available')
    //     .order('created_at', { ascending: false })
    //     .limit(6);

    //   if (error) throw error;
    //   return data?.map(this.mapToPitchInfo) || [];
    // } catch (error) {
    //   console.error("PitchService.getFeaturedPitches error:", error);
    //   return [];
    // }
    console.log("PitchService.getFeaturedPitches called (Mock)");
    return this.simulateFetch(this.MOCK_PITCHES, 1500);
  }

  /**
   * Chi tiết sân theo ID .
   */
  static async getPitchById(id: string): Promise<PitchInfo | null> {
    // try {
    //   if (!supabase) return null;

    //   const { data, error } = await supabase
    //     .from("pitches")
    //     .select(`
    //       *,
    //       venues (*),
    //       pitch_categories (*)
    //     `)
    //     .eq("id", id)
    //     .single();

    //   if (error) throw error;
    //   return data ? this.mapToPitchInfo(data) : null;
    // } catch (error) {
    //    console.error("PitchService.getPitchById error:", error);
    //    return null;
    // }
    console.log(`PitchService.getPitchById called with id: ${id}`);
    const pitch = this.MOCK_PITCHES.find(p => p.id === id) || null;
    return this.simulateFetch(pitch, 800);
  }
}
