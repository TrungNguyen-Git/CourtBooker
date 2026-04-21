"use client"

import { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

interface AdminPageHeaderProps {
  title: string
  description?: string
  actionButton?: ReactNode
  showBackButton?: boolean
  onBack?: () => void
}

export function AdminPageHeader({
  title,
  description,
  actionButton,
  showBackButton = false,
  onBack
}: AdminPageHeaderProps) {
  const router = useRouter()

  const handleBack = () => {
    if (onBack) {
      onBack()
    } else {
      router.back()
    }
  }

  return (
    <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-border/50 pb-4 mb-6 -mx-6 px-6 pt-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {showBackButton && (
            <Button variant="outline" size="icon" onClick={handleBack} className="h-9 w-9 rounded-full">
              <ArrowLeft size={16} />
            </Button>
          )}
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-on-background">
              {title}
            </h1>
            {description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                {description}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {actionButton && actionButton}
        </div>
      </div>
    </div>
  )
}
