"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { MessageSquare, Phone, Mail, Clock, ChevronDown, ChevronUp, Send, MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const FAQ_ITEMS = [
  {
    q: "Tôi có thể hủy đặt sân không?",
    a: "Có thể. Nếu hủy trước 24 giờ, bạn sẽ được hoàn lại 100% tiền cọc. Nếu hủy trong vòng 12-24 giờ, bạn sẽ được hoàn 50%. Hủy dưới 12 giờ không được hoàn cọc.",
  },
  {
    q: "Làm thế nào để tôi Check-in khi đến sân?",
    a: "Sau khi đặt thành công, bạn sẽ nhận được một mã QR trong mục Lịch đặt của tôi. Nhân viên tại quầy sẽ quét mã QR đó để xác nhận lượt chơi của bạn.",
  },
  {
    q: "Nếu trời mưa thì có được hoãn lịch không?",
    a: "Với các sân ngoài trời, chúng tôi hỗ trợ dời lịch 1 lần miễn phí nếu có mưa lớn. Bạn có thể liên hệ hotline trước giờ đá 2 tiếng để được hỗ trợ.",
  },
  {
    q: "Tôi có thể đặt sân cố định hàng tuần không?",
    a: "Có! Hãy liên hệ trực tiếp với cụm sân qua số điện thoại để đặt lịch cố định (Fixed Booking). Hình thức này thường được ưu đãi giảm giá 10-15%.",
  },
  {
    q: "Sân có cho thuê dụng cụ không?",
    a: "Phụ thuộc vào từng cụm sân. Phần lớn các sân trong hệ thống đều có dịch vụ cho thuê áo, bóng và nước uống tại quầy. Xem chi tiết trong phần mô tả của từng sân.",
  },
]

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", message: "" })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Placeholder: Trong thực tế sẽ gửi đến API
    setSubmitted(true)
  }

  return (
    <main className="flex-1 w-full">
      {/* Hero Header */}
      <section className="relative pt-28 pb-16 px-6 bg-gradient-to-br from-primary/5 via-background to-background">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <Badge variant="outline" className="text-primary border-primary/30 uppercase tracking-widest text-[10px] font-bold px-3 py-1 rounded-full mb-4">
            Trung tâm hỗ trợ
          </Badge>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-4">
            Chúng tôi luôn <span className="text-primary">sẵn sàng</span> giúp bạn
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Có thắc mắc? Liên lạc với chúng tôi qua hotline hoặc gửi tin nhắn bên dưới. Đội ngũ hỗ trợ luôn phản hồi trong vòng 30 phút.
          </p>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="py-12 px-6 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {[
            {
              icon: <Phone size={28} className="text-primary" />,
              title: "Hotline",
              value: "1900 1234",
              note: "Hỗ trợ 8:00 — 22:00 mỗi ngày",
            },
            {
              icon: <Mail size={28} className="text-primary" />,
              title: "Email",
              value: "support@courtbooker.vn",
              note: "Phản hồi trong vòng 2 giờ",
            },
            {
              icon: <MapPin size={28} className="text-primary" />,
              title: "Văn phòng",
              value: "30 Phan Thúc Duyện, Q.Tân Bình",
              note: "T2-T6, 9:00 — 17:00",
            },
          ].map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl border border-border/50 p-6 shadow-sm hover:shadow-md transition-shadow text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                {card.icon}
              </div>
              <p className="text-xs uppercase font-bold tracking-widest text-muted-foreground mb-1">{card.title}</p>
              <p className="font-bold text-on-background mb-1">{card.value}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1 justify-center">
                <Clock size={11} />
                {card.note}
              </p>
            </motion.div>
          ))}
        </div>

        {/* 2 cột: FAQ + Form liên hệ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* FAQ */}
          <div>
            <h2 className="text-2xl font-extrabold tracking-tighter mb-6">Câu hỏi thường gặp</h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item, i) => (
                <div
                  key={i}
                  className="border border-border/50 rounded-2xl overflow-hidden bg-white"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left font-semibold text-on-background hover:bg-surface-container-low transition-colors"
                  >
                    <span>{item.q}</span>
                    {openFaq === i ? <ChevronUp size={16} className="shrink-0 text-primary" /> : <ChevronDown size={16} className="shrink-0 text-muted-foreground" />}
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border/30 pt-4">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Form liên hệ */}
          <div>
            <h2 className="text-2xl font-extrabold tracking-tighter mb-6">Gửi tin nhắn cho chúng tôi</h2>
            {submitted ? (
              <div className="bg-primary/10 rounded-2xl p-8 text-center">
                <Send size={40} className="text-primary mx-auto mb-3" />
                <h3 className="font-bold text-primary text-lg mb-1">Đã nhận được tin nhắn!</h3>
                <p className="text-muted-foreground text-sm">Chúng tôi sẽ phản hồi bạn qua email trong vòng 2 giờ.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs uppercase font-bold text-muted-foreground tracking-wider block mb-1.5">Họ và tên</label>
                  <Input
                    required
                    placeholder="Nguyễn Văn A"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className="rounded-xl border-border/60 focus:border-primary h-12"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase font-bold text-muted-foreground tracking-wider block mb-1.5">Email</label>
                  <Input
                    required
                    type="email"
                    placeholder="email@example.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    className="rounded-xl border-border/60 focus:border-primary h-12"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase font-bold text-muted-foreground tracking-wider block mb-1.5">Nội dung</label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Mô tả vấn đề của bạn..."
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-xl border border-border/60 focus:border-primary focus:outline-none px-4 py-3 text-sm resize-none transition-colors"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full cta-gradient text-white rounded-xl font-bold h-12 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all border-none"
                >
                  <Send size={16} className="mr-2" /> Gửi tin nhắn
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
