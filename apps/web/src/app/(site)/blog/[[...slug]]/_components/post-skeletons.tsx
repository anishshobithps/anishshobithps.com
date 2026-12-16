import { Panel, PanelRow, panelListItem } from "@/components/layouts/page";
import { Skeleton, SkeletonLine } from "@repo/ui/components/skeleton";
import { SectionLabel, Text, TypographyMuted } from "@repo/ui/components/typography";

export function StatsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading reads and comments"
      className="flex h-5 items-center gap-x-4"
    >
      <div className="flex items-center gap-1.5">
        <Skeleton className="size-3.5 rounded-full" />
        <Skeleton className="h-2.5 w-14" />
      </div>
      <Skeleton className="h-2.5 w-20" />
    </div>
  );
}

export function EndMessageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex h-4 items-center">
      <Skeleton className="h-2.5 w-56 max-w-full" />
    </div>
  );
}

function CommentSkeleton() {
  return (
    <div className={`${panelListItem} px-gutter py-3 sm:py-4`}>
      <div className="flex gap-2.5 sm:gap-3">
        <Skeleton className="size-7 shrink-0 rounded-full sm:size-8" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex h-4 items-center gap-2">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Text as="div" variant="muted" className="text-compact leading-relaxed sm:text-sm">
            <SkeletonLine className="w-3/4 max-w-md" />
          </Text>
          <div className="pt-0.5">
            <Skeleton className="h-8 w-44" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function EngagementSkeleton() {
  return (
    <Panel role="status" aria-label="Loading reactions and comments">
      <PanelRow className="py-3">
        <SectionLabel asChild>
          <div>
            <SkeletonLine className="w-52" />
          </div>
        </SectionLabel>
      </PanelRow>
      <PanelRow className="py-8">
        <div className="flex flex-col items-center gap-5">
          <div className="flex flex-col items-center gap-3">
            <Skeleton className="h-13 w-8" />
            <div className="flex flex-col items-center gap-1.5">
              <Skeleton className="h-3.5 w-36" />
              <TypographyMuted asChild className="text-xs">
                <div>
                  <SkeletonLine className="w-40" />
                </div>
              </TypographyMuted>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Skeleton className="h-8 w-29.5" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-8 w-25" />
          </div>
          <TypographyMuted asChild className="text-xs">
            <div>
              <SkeletonLine className="w-24" />
            </div>
          </TypographyMuted>
        </div>
      </PanelRow>
      <PanelRow className="py-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <Skeleton className="size-10 shrink-0" />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex h-4.75 items-center">
                <Skeleton className="h-3.5 w-36" />
              </div>
              <TypographyMuted asChild className="text-xs">
                <div>
                  <SkeletonLine className="w-full max-w-md" />
                  <SkeletonLine className="w-4/5 lg:hidden" />
                  <SkeletonLine className="w-1/3 sm:hidden" />
                </div>
              </TypographyMuted>
            </div>
          </div>
          <Skeleton className="h-8 w-full shrink-0 sm:w-42" />
        </div>
      </PanelRow>
      <PanelRow className="flex items-center justify-between gap-3 rounded-b-none py-2.5">
        <SectionLabel asChild className="text-2xs">
          <div>
            <SkeletonLine className="w-16" />
          </div>
        </SectionLabel>
        <Skeleton className="h-5 w-6" />
      </PanelRow>
      <div>
        <CommentSkeleton />
        <CommentSkeleton />
      </div>
    </Panel>
  );
}
