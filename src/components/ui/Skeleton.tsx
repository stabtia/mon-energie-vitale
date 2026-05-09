import clsx from 'clsx'

interface SkeletonProps {
  className?: string
  rounded?: boolean
}

export const Skeleton = ({ className, rounded = false }: SkeletonProps) => (
  <div
    className={clsx(
      'bg-beige-200 dark:bg-dark-700 animate-pulse',
      rounded ? 'rounded-full' : 'rounded-lg',
      className
    )}
  />
)

export const ContentSkeleton = () => (
  <div className="space-y-4 p-5">
    <Skeleton className="h-6 w-3/4" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-5/6" />
    <Skeleton className="h-4 w-full" />
    <div className="flex gap-2 pt-2">
      <Skeleton className="h-6 w-20 rounded-full" rounded />
      <Skeleton className="h-6 w-16 rounded-full" rounded />
      <Skeleton className="h-6 w-24 rounded-full" rounded />
    </div>
  </div>
)
