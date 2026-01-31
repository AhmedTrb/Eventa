import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface EventCardSkeletonProps {
  className?: string;
}

export function EventCardSkeleton({ className }: EventCardSkeletonProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      {/* Image Skeleton */}
      <Skeleton className="aspect-[16/10] rounded-none" />
      
      {/* Content Skeleton */}
      <div className="p-4 space-y-3">
        {/* Title & Venue */}
        <div className="space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        
        {/* Date & Location */}
        <div className="flex gap-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-24" />
        </div>
        
        {/* Price & Availability */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="space-y-1">
            <Skeleton className="h-3 w-8" />
            <Skeleton className="h-5 w-16" />
          </div>
          <div className="space-y-1 text-right">
            <Skeleton className="h-3 w-12 ml-auto" />
            <Skeleton className="h-5 w-20" />
          </div>
        </div>
      </div>
    </Card>
  );
}

interface EventCardSkeletonGridProps {
  count?: number;
  className?: string;
}

export function EventCardSkeletonGrid({ count = 6, className }: EventCardSkeletonGridProps) {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}
