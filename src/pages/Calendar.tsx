import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
} from 'date-fns'
import { fr } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Plus, Clock } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { CONTENT_TYPE_EMOJIS, FORMAT_LABELS } from '@/types'
import clsx from 'clsx'

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export const Calendar = () => {
  const { generatedContents } = useAppStore()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Pad start with empty days
  const startPadding = (monthStart.getDay() + 6) % 7

  const getContentsForDay = (date: Date) =>
    generatedContents.filter((c) => isSameDay(new Date(c.createdAt), date))

  const selectedDayContents = selectedDate ? getContentsForDay(selectedDate) : []

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Calendar */}
      <div className="lg:col-span-2">
        <Card>
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-2 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-xl transition-colors"
            >
              <ChevronLeft size={18} className="text-dark-600 dark:text-dark-300" />
            </button>
            <h3 className="font-semibold text-dark-800 dark:text-white capitalize">
              {format(currentMonth, 'MMMM yyyy', { locale: fr })}
            </h3>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-2 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-xl transition-colors"
            >
              <ChevronRight size={18} className="text-dark-600 dark:text-dark-300" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 mb-2">
            {WEEKDAYS.map((day) => (
              <div key={day} className="text-center text-xs font-medium text-dark-400 dark:text-dark-500 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startPadding }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {days.map((day) => {
              const dayContents = getContentsForDay(day)
              const isSelected = selectedDate ? isSameDay(day, selectedDate) : false
              const todayDay = isToday(day)
              const inMonth = isSameMonth(day, currentMonth)

              return (
                <motion.button
                  key={day.toISOString()}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedDate(day)}
                  className={clsx(
                    'relative aspect-square flex flex-col items-center justify-start pt-1.5 rounded-xl text-sm transition-all',
                    isSelected
                      ? 'bg-olive-600 text-white'
                      : todayDay
                      ? 'bg-terra-50 dark:bg-terra-900/20 text-terra-600 dark:text-terra-400 font-semibold'
                      : inMonth
                      ? 'hover:bg-beige-100 dark:hover:bg-dark-700 text-dark-700 dark:text-dark-200'
                      : 'text-dark-300 dark:text-dark-600'
                  )}
                >
                  <span className="text-xs sm:text-sm font-medium">{format(day, 'd')}</span>
                  {dayContents.length > 0 && (
                    <div className="flex gap-0.5 mt-0.5 flex-wrap justify-center px-1">
                      {dayContents.slice(0, 3).map((c) => (
                        <span
                          key={c.id}
                          className={clsx(
                            'w-1 h-1 rounded-full',
                            isSelected ? 'bg-white' : 'bg-olive-500 dark:bg-olive-400'
                          )}
                        />
                      ))}
                    </div>
                  )}
                </motion.button>
              )
            })}
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-4 text-xs text-dark-400 dark:text-dark-500">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-olive-500" />
              Contenu généré
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-terra-400" />
              Aujourd'hui
            </div>
          </div>
        </Card>
      </div>

      {/* Selected Day Panel */}
      <div className="space-y-4">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-dark-800 dark:text-white text-sm">
              {selectedDate
                ? format(selectedDate, 'EEEE d MMMM', { locale: fr })
                : 'Sélectionnez une date'}
            </h3>
            {isToday(selectedDate ?? new Date()) && (
              <Badge variant="terra" dot>Aujourd'hui</Badge>
            )}
          </div>

          {selectedDayContents.length > 0 ? (
            <div className="space-y-3">
              {selectedDayContents.map((c, i) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-beige-50 dark:bg-dark-700 rounded-xl p-3"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="text-lg">{CONTENT_TYPE_EMOJIS[c.type]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-dark-700 dark:text-dark-200 truncate">
                        {c.hook.slice(0, 50)}...
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge variant="beige" size="sm">{FORMAT_LABELS[c.format]}</Badge>
                        <span className="flex items-center gap-1 text-xs text-dark-400 dark:text-dark-500">
                          <Clock size={11} />
                          {c.bestPublishTime}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-3xl mb-2">📅</div>
              <p className="text-sm text-dark-500 dark:text-dark-400">Aucun contenu pour ce jour</p>
              <p className="text-xs text-dark-400 dark:text-dark-500 mt-1">
                Générez du contenu depuis le Générateur IA
              </p>
            </div>
          )}
        </Card>

        {/* Weekly Overview */}
        <Card>
          <h3 className="font-semibold text-dark-800 dark:text-white text-sm mb-3">Cette semaine</h3>
          <div className="space-y-2">
            {[
              { label: 'Contenus planifiés', value: generatedContents.filter(c => !c.isDraft).length },
              { label: 'Brouillons', value: generatedContents.filter(c => c.isDraft).length },
              { label: 'Favoris', value: generatedContents.filter(c => c.isFavorite).length },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between text-sm">
                <span className="text-dark-600 dark:text-dark-300">{item.label}</span>
                <span className="font-semibold text-dark-800 dark:text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Publication Schedule */}
        <Card gradient="olive">
          <div className="flex items-center gap-2 mb-3">
            <Plus size={16} className="text-white" />
            <h3 className="font-semibold text-white text-sm">Horaires optimaux</h3>
          </div>
          <div className="space-y-1.5">
            {[
              { time: '07:00', label: 'Matin — pic d\'activité' },
              { time: '12:30', label: 'Midi — pause déjeuner' },
              { time: '18:00', label: 'Soir — retour travail' },
              { time: '20:00', label: 'Soirée — engagement max' },
            ].map((slot) => (
              <div key={slot.time} className="flex items-center gap-2.5 text-sm">
                <span className="font-bold text-white w-12">{slot.time}</span>
                <span className="text-olive-100 text-xs">{slot.label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
