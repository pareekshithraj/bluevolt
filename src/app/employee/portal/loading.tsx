import { Skeleton } from "@/components/ui/skeleton";

export default function PortalLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-[84px] w-full rounded-[15px]" />
      <Skeleton className="h-[420px] w-full rounded-[15px]" />
    </div>
  );
}
