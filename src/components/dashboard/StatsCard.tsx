import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { ReactNode } from 'react'
import clsx from 'clsx'

interface StatsCardProps {
  label: string
  value: string | number
  growth?: number
  icon: ReactNode
  color?: 'olive' | 'terra' | 'blue' | 'purple'
  suffix?: string
  delay?: number
}

const colorMap = {
  olive: {
    icon: 'bg-olive-100 dark:bg-olive-900/30 text-olive-600 dark:text-olive-400',
    growth: 'text-olive-600 dark:text-olive-400',
  },
  terra: {
    icon: 'bg-terra-100 dark:bg-terra-900/30 text-terra-600 dark:text-terra-400',
    growth: 'text-terra-600 dark:text-terra-400',
  },
  blue: {
    icon: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    growth: 'text-blue-600 dark:text-blue-400',
  },
  purple: {
    icon: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    growth: 'text-purple-600 dark:text-purple-400',
  },
}

export const StatsCard = ({ label, value, growth, icon, color = 'olive', suffix, delay = 0 }: StatsCardProps) => {
  const positive = (growth ?? 0) >= 0
  const colors = colorMap[color]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="bg-white dark:bg-dark-800 rounded-2xl p-5 border border-beige-200 dark:border-dark-700 shadow-card hover:shadow-card-hover transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', colors.icon)}>
          {icon}
        </div>
        {growth !== undefined && (
          <div
            className={clsx(
              'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full',
              positive
                ? 'bg-olive-50 dark:bg-olive-900/20 text-olive-600 dark:text-olive-400'
                : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
            )}
          >
            {positive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {Math.abs(growth)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-dark-800 dark:text-white mb-1">
        {value}
        {suffix && <span className="text-base font-medium text-dark-500 ml-1">{suffix}</span>}
      </div>
      <p className="text-sm text-dark-500 dark:text-dark-400">{label}</p>
    </motion.div>
  )
}
