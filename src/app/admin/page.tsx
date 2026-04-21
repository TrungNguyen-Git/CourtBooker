import { AdminPageHeader } from "@/components/layout/admin-page-header"

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader 
        title="Tổng quan Admin" 
        description="Chào mừng đến với trang quản trị cấp cao. Tại đây bạn có thể xem thống kê tổng thể, quản lý người dùng và sân bóng trên hệ thống."
      />

      
      {/* Placeholder Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-border/50 shadow-sm">
          <h3 className="font-medium text-muted-foreground mb-2 text-sm">Tổng Doanh Thu Điểm Đặt</h3>
          <p className="text-4xl font-extrabold text-primary">0 ₫</p>
        </div>
        <div className="p-6 rounded-2xl bg-white border border-border/50 shadow-sm">
          <h3 className="font-medium text-muted-foreground mb-2 text-sm">Lịch đặt chờ duyệt</h3>
          <p className="text-4xl font-extrabold text-on-surface">0</p>
        </div>
        <div className="p-6 rounded-2xl bg-white border border-border/50 shadow-sm">
          <h3 className="font-medium text-muted-foreground mb-2 text-sm">Tổng người dùng</h3>
          <p className="text-4xl font-extrabold text-on-surface">0</p>
        </div>
      </div>
    </div>
  )
}
