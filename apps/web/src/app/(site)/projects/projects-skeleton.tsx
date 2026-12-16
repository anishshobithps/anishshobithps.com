import { CardGrid, CardGridItem } from "@/components/layouts/page";
import { Skeleton, SkeletonLine } from "@repo/ui/components/skeleton";
import { Heading, SectionLabel, TypographyMuted } from "@repo/ui/components/typography";

function ProjectCardSkeleton() {
  return (
    <CardGridItem>
      <SectionLabel pixel asChild className="absolute top-4 right-4 @sm:top-6 @sm:right-6">
        <div>
          <SkeletonLine className="w-7" />
        </div>
      </SectionLabel>
      <div className="space-y-4">
        <Heading as="div" level="h4" className="pr-14">
          <SkeletonLine className="w-2/5" />
        </Heading>
        <TypographyMuted asChild className="leading-relaxed">
          <div>
            <SkeletonLine />
            <SkeletonLine className="w-11/12" />
            <SkeletonLine className="w-4/5" />
            <SkeletonLine className="w-1/2 @md:hidden" />
          </div>
        </TypographyMuted>
        <div className="flex flex-wrap gap-2 pt-2">
          <div className="flex h-6.25 items-center">
            <Skeleton className="h-5.5 w-12" />
          </div>
          <div className="flex h-6.25 items-center">
            <Skeleton className="h-5.5 w-20" />
          </div>
          <div className="flex h-6.25 items-center">
            <Skeleton className="h-5.5 w-16" />
          </div>
          <div className="flex h-6.25 items-center">
            <Skeleton className="h-5.5 w-18" />
          </div>
        </div>
        <div className="flex gap-2 pt-4">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-24" />
        </div>
      </div>
    </CardGridItem>
  );
}

function MoreProjectsSkeleton() {
  return (
    <CardGridItem className="p-0 @sm:p-0 @lg:p-0 md:col-span-2">
      <div className="flex items-center justify-between gap-4 p-4 @sm:p-6 @lg:p-8">
        <div className="flex min-w-0 flex-col gap-1">
          <SectionLabel pixel asChild>
            <div>
              <SkeletonLine className="w-28" />
            </div>
          </SectionLabel>
          <Heading as="div" level="h4">
            <SkeletonLine className="w-36" />
          </Heading>
        </div>
        <Skeleton className="size-5 shrink-0" />
      </div>
    </CardGridItem>
  );
}

export function ProjectsSkeleton({
  count = 4,
  more = false,
}: {
  count?: number;
  more?: boolean;
}) {
  return (
    <CardGrid aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <ProjectCardSkeleton key={index} />
      ))}
      {more && <MoreProjectsSkeleton />}
    </CardGrid>
  );
}
