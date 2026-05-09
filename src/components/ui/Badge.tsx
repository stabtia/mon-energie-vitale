import { ReactNode } from 'react'
import clsx from 'clsx'

interface BadgeProps {
  children: ReactNode
  variant?: 'olive' | 'terra' | 'beige' | 'dark' | 'blue' | 'purple'
  size?: 'sm' | 'md'
  dot?: boolean
  className?: string
}

const variants = {
  olive: 'bg-olive-100 text-olive-700 dark:bg-olive-900/30 dark:text-olive-300',
  terra: 'bg-terra-100 text-terra-700 dark:bg-terra-900/30 dark:text-terra-300',
  beige: 'bg-beige-200 text-dark-700 dark:bg-dark-700 dark:text-beige-300',
  dark: 'bg-dark-100 text-dark-700 dark:bg-dark-700 dark:text-dark-200',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  purple: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
}

const dotColors = {
  olive: 'bg-olive-500',
  terra: 'bg-terra-500',
  beige: 'bg-dark-500',
  dark: 'bg-dark-500',
  blue: 'bg-blue-500',
  purple: 'bg-purple-500',
}

const sizes = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
}

export const Badge = ({ children, variant = 'olive', size = 'md', dot = false, className }: BadgeProps) => (
  <span
    className={clsx(
      'inline-flex items-center gap-1.5 font-medium rounded-full',
      variants[variant],
      sizes[size],
      className
    )}
  >
    {dot && <span className={clsx('w-1.5 h-1.5 rounded-full', dotColors[variant])} />}
    {children}
  </span>
)
