import { AdminPageHeader } from "@/components/layout/admin-page-header"

export default function StaffPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader 
        title="Tổng quan Nghiệp vụ sân" 
        description="Không gian làm việc cho nhân viên sân bóng. Bạn có thể xác nhận lịch và kiểm tra trạng thái khách đến sân tại đây."
      />

      
      {/* Placeholder Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-border/50 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="font-medium text-muted-foreground mb-2 text-sm">Lịch đặt cần check-in hôm nay</h3>
            <p className="text-4xl font-extrabold text-accent">0</p>
          </div>
        </div>
        <div className="p-6 rounded-2xl bg-white border border-border/50 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="font-medium text-muted-foreground mb-2 text-sm">Sân đang trống hiện tại</h3>
            <p className="text-4xl font-extrabold text-on-surface">0 / 0</p>
          </div>
        </div>
      </div>
    </div>
  )
}
