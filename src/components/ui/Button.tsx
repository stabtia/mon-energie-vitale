import { motion } from 'framer-motion'
import { ReactNode, ButtonHTMLAttributes } from 'react'
import clsx from 'clsx'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'terra'
  size?: 'sm' | 'md' | 'lg'
  icon?: ReactNode
  iconRight?: ReactNode
  loading?: boolean
  children: ReactNode
}

const variants = {
  primary: 'bg-olive-600 hover:bg-olive-700 text-white shadow-olive',
  secondary: 'bg-beige-100 hover:bg-beige-200 text-dark-800 dark:bg-dark-700 dark:hover:bg-dark-600 dark:text-beige-100',
  ghost: 'bg-transparent hover:bg-beige-100 text-dark-700 dark:hover:bg-dark-700 dark:text-beige-200',
  danger: 'bg-red-500 hover:bg-red-600 text-white',
  terra: 'bg-terra-500 hover:bg-terra-600 text-white shadow-terra',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) => (
  <motion.button
    whileTap={{ scale: 0.97 }}
    whileHover={{ scale: 1.01 }}
    className={clsx(
      'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 select-none',
      variants[variant],
      sizes[size],
      (disabled || loading) && 'opacity-60 cursor-not-allowed pointer-events-none',
      className
    )}
    disabled={disabled || loading}
    {...(props as Record<string, unknown>)}
  >
    {loading ? (
      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
    ) : icon ? (
      <span className="flex-shrink-0">{icon}</span>
    ) : null}
    {children}
    {iconRight && <span className="flex-shrink-0">{iconRight}</span>}
  </motion.button>
)
