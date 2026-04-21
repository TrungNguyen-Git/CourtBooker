import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex-1 w-full flex items-center justify-center min-h-[50vh]">
      <div className="flex flex-col items-center gap-4 text-muted-foreground">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="font-medium animate-pulse">Đang tải dữ liệu, vui lòng chờ...</p>
      </div>
    </div>
  );
}
