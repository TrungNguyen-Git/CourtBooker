/**
 * Định nghĩa các kiểu dữ liệu (Interfaces/Types) dùng chung cho toàn bộ dự án.
 */
export interface PitchInfo {
  id: string
  title: string        // Tên cụm sân (Venue Name)
  pitchName?: string   // Tên sân con (Pitch Name)
  location: string     // Địa chỉ
  district: string     // Quận/Huyện
  price: string        // Giá hiển thị (VNĐ)
  image: string        // Link ảnh
  verified?: boolean
  amenities: string[]
  rating?: number
  reviewCount?: number
  description?: string
}
