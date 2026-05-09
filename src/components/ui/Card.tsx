import { motion, HTMLMotionProps } from 'framer-motion'
import { ReactNode } from 'react'
import clsx from 'clsx'

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode
  hover?: boolean
  glass?: boolean
  gradient?: 'olive' | 'terra' | 'warm' | 'none'
  padding?: 'sm' | 'md' | 'lg' | 'none'
}

const paddings = {
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
  none: '',
}

const gradients = {
  olive: 'bg-gradient-olive text-white',
  terra: 'bg-gradient-terra text-white',
  warm: 'bg-gradient-warm',
  none: 'bg-white dark:bg-dark-800',
}

export const Card = ({
  children,
  hover = false,
  glass = false,
  gradient = 'none',
  padding = 'md',
  className,
  ...props
}: CardProps) => (
  <motion.div
    whileHover={hover ? { y: -2, boxShadow: '0 8px 30px rgba(0,0,0,0.12)' } : undefined}
    transition={{ duration: 0.2 }}
    className={clsx(
      'rounded-2xl border transition-all duration-200',
      gradients[gradient],
      paddings[padding],
      glass
        ? 'bg-white/70 dark:bg-dark-800/70 backdrop-blur-md border-white/20 dark:border-dark-600/20'
        : gradient === 'none'
        ? 'border-beige-200 dark:border-dark-700 shadow-card'
        : 'border-transparent shadow-card',
      className
    )}
    {...props}
  >
    {children}
  </motion.div>
)
