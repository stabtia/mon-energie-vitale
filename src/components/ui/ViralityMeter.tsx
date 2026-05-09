import clsx from 'clsx'
import { Zap } from 'lucide-react'

interface ViralityMeterProps {
  score: 1 | 2 | 3 | 4 | 5
  showLabel?: boolean
}

const labels = {
  1: 'Faible',
  2: 'Moyen',
  3: 'Bon',
  4: 'Très bon',
  5: 'Viral 🔥',
}

const colors = {
  1: 'bg-gray-300',
  2: 'bg-yellow-400',
  3: 'bg-olive-400',
  4: 'bg-olive-600',
  5: 'bg-terra-500',
}

export const ViralityMeter = ({ score, showLabel = true }: ViralityMeterProps) => (
  <div className="flex items-center gap-2">
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={clsx(
            'w-5 h-1.5 rounded-full transition-all',
            i <= score ? colors[score] : 'bg-beige-300 dark:bg-dark-600'
          )}
        />
      ))}
    </div>
    {showLabel && (
      <span className="text-xs font-medium text-dark-500 dark:text-dark-300 flex items-center gap-1">
        <Zap size={10} className={score >= 4 ? 'text-terra-500' : 'text-olive-500'} />
        {labels[score]}
      </span>
    )}
  </div>
)
