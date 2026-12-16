import { cn } from "@repo/ui/lib/cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-accent", className)}
      {...props}
    />
  )
}

function SkeletonLine({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton-line"
      className={cn("flex h-lh items-center", className)}
      {...props}
    >
      <Skeleton className="h-[0.6lh] w-full" />
    </div>
  )
}

export { Skeleton, SkeletonLine }
