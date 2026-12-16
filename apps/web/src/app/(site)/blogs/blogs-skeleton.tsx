import { Divider } from "@repo/ui/components/divider";
import { Skeleton, SkeletonLine } from "@repo/ui/components/skeleton";
import { Heading, TypographyMuted } from "@repo/ui/components/typography";
import { cn } from "@repo/ui/lib/cn";
import { postGrid } from "@/app/(site)/blogs/post-grid";
import type { ReactNode } from "react";

function DateSkeleton() {
  return (
    <TypographyMuted asChild className="font-mono text-xs">
      <div>
        <SkeletonLine className="w-20" />
      </div>
    </TypographyMuted>
  );
}

function TagRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex gap-1.5", className)}>{children}</div>;
}

function FeaturedPostSkeleton() {
  return (
    <div className="grid h-full md:grid-cols-[3fr_2fr]">
      <Skeleton className="aspect-video rounded-none md:aspect-auto md:min-h-80" />
      <div className="flex flex-col justify-center gap-4 p-gutter md:p-8">
        <DateSkeleton />
        <Heading as="div" level="h3">
          <SkeletonLine />
          <SkeletonLine className="w-4/5" />
          <SkeletonLine className="hidden w-3/5 md:flex" />
          <SkeletonLine className="hidden w-2/5 md:max-lg:flex" />
        </Heading>
        <TypographyMuted asChild className="leading-relaxed">
          <div>
            <SkeletonLine />
            <SkeletonLine className="w-4/5" />
            <SkeletonLine className="hidden w-1/2 md:max-lg:flex" />
          </div>
        </TypographyMuted>
        <div className="flex flex-col gap-1.5 pt-2">
          <TagRow>
            <Skeleton className="h-5 w-12" />
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-20" />
          </TagRow>
          <TagRow>
            <Skeleton className="h-5 w-14" />
            <Skeleton className="h-5 w-18" />
          </TagRow>
        </div>
      </div>
    </div>
  );
}

function PostSkeleton() {
  return (
    <div className="grid h-full grid-rows-[auto_1fr]">
      <Skeleton className="aspect-video rounded-none" />
      <div className="flex flex-col gap-3 p-gutter">
        <DateSkeleton />
        <Heading as="div" level="h4">
          <SkeletonLine className="w-4/5" />
          <SkeletonLine className="hidden w-1/2 md:max-lg:flex" />
        </Heading>
        <TypographyMuted asChild className="leading-relaxed">
          <div>
            <SkeletonLine />
            <SkeletonLine className="w-3/5" />
          </div>
        </TypographyMuted>
        <div className="mt-auto flex flex-col gap-1.5 pt-2">
          <TagRow>
            <Skeleton className="h-5 w-14" />
            <Skeleton className="h-5 w-16" />
          </TagRow>
          <TagRow className="lg:hidden">
            <Skeleton className="h-5 w-20" />
          </TagRow>
        </div>
      </div>
    </div>
  );
}

export function BlogsSkeleton({ count }: { count: number }) {
  const grid = postGrid(Array.from({ length: Math.max(count, 1) }), true);

  return (
    <div className="flex flex-col -mt-6" aria-hidden="true">
      <div className="flex flex-wrap sm:flex-nowrap sm:justify-end gap-3 pb-6">
        <Skeleton className="h-9 w-full sm:flex-1 min-w-0" />
        <div className="flex w-full sm:w-auto gap-3">
          <Skeleton className="h-9 min-w-0 flex-1 sm:w-72 sm:flex-none" />
          <Skeleton className="h-9 w-31.5 shrink-0" />
        </div>
      </div>

      <Divider />

      <div className="-mx-gutter grid grid-cols-1 gap-px bg-line md:grid-cols-2">
        {grid.cells.map((cell, index) => {
          const featured = index === 0;
          const filler = cell === "filler";
          return (
            <div
              key={index}
              className={cn(
                "overflow-hidden bg-background",
                featured && "md:col-span-2",
                filler && "hidden md:block",
                grid.corners(index),
              )}
            >
              {!filler && (featured ? <FeaturedPostSkeleton /> : <PostSkeleton />)}
            </div>
          );
        })}
      </div>

      <Divider />

      <div className="flex flex-col items-center gap-3 pt-6">
        <TypographyMuted asChild className="text-xs">
          <div>
            <SkeletonLine className="w-36" />
          </div>
        </TypographyMuted>
      </div>
    </div>
  );
}
