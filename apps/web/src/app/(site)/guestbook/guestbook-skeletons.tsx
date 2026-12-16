import { panelListItem } from "@/components/layouts/page";
import { Skeleton, SkeletonLine } from "@repo/ui/components/skeleton";
import { Text, TypographyMuted } from "@repo/ui/components/typography";
import { cn } from "@repo/ui/lib/cn";

export function GuestbookAuthSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <div aria-hidden="true" className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Skeleton className="size-7 shrink-0 rounded-full" />
          <Skeleton className="h-3.5 w-32" />
        </div>
        <Skeleton className="h-8 w-9 shrink-0 sm:w-24" />
      </div>
      <div aria-hidden="true" className="space-y-2">
        <Skeleton className="h-20 w-full" />
        <div className="flex items-center justify-between gap-3">
          <TypographyMuted asChild className="text-xs">
            <div>
              <SkeletonLine className="w-14" />
            </div>
          </TypographyMuted>
          <Skeleton className="h-8 w-18" />
        </div>
      </div>
    </div>
  );
}

function EntrySkeleton() {
  return (
    <div className={cn(panelListItem, "px-gutter py-3 sm:py-4")}>
      <div className="flex gap-2.5 sm:gap-3">
        <Skeleton className="size-7 shrink-0 rounded-full sm:size-8" />
        <div className="min-w-0 flex-1 space-y-1 sm:space-y-1.5">
          <div className="flex h-5.5 items-center gap-2">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Text as="div" variant="muted" className="text-compact leading-relaxed sm:text-sm">
            <SkeletonLine className="w-2/3 max-w-md" />
          </Text>
          <div className="pt-0.5">
            <Skeleton className="h-8 w-10 sm:w-18" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function GuestbookEntriesSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="max-h-[60vh] overflow-hidden">
      {Array.from({ length: count }).map((_, index) => (
        <EntrySkeleton key={index} />
      ))}
    </div>
  );
}
