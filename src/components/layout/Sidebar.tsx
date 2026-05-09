import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Sparkles,
  Calendar,
  BarChart3,
  MessageSquare,
  BookMarked,
  Crown,
  Zap,
  ChevronRight,
  X,
} from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import clsx from 'clsx'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/generator', label: 'Générateur IA', icon: Sparkles, highlight: true },
  { to: '/calendar', label: 'Calendrier', icon: Calendar },
  { to: '/analytics', label: 'Analytiques', icon: BarChart3 },
  { to: '/coach', label: 'Coach Viral IA', icon: MessageSquare },
  { to: '/drafts', label: 'Mes contenus', icon: BookMarked },
  { to: '/premium', label: 'Premium', icon: Crown, premium: true },
]

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { isPremium } = useAppStore()
  const location = useLocation()

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-olive rounded-xl flex items-center justify-center shadow-olive">
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-dark-800 dark:text-white text-sm leading-none">VitalBoost</h1>
            <span className="text-xs text-olive-600 dark:text-olive-400 font-medium">IA Content</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-lg"
        >
          <X size={18} className="text-dark-500" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon, highlight, premium }) => {
          const isActive = location.pathname === to
          const locked = premium && !isPremium

          return (
            <NavLink
              key={to}
              to={to}
              onClick={() => onClose()}
              className={clsx(
                'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative',
                isActive
                  ? highlight
                    ? 'bg-gradient-olive text-white shadow-olive'
                    : 'bg-beige-100 dark:bg-dark-700 text-olive-700 dark:text-olive-300'
                  : 'text-dark-600 dark:text-dark-300 hover:bg-beige-100 dark:hover:bg-dark-700 hover:text-dark-800 dark:hover:text-white'
              )}
            >
              <Icon
                size={18}
                className={clsx(
                  'flex-shrink-0 transition-colors',
                  isActive && highlight ? 'text-white' : isActive ? 'text-olive-600 dark:text-olive-400' : ''
                )}
              />
              <span className="flex-1">{label}</span>
              {locked && (
                <Crown size={12} className="text-terra-500 opacity-70" />
              )}
              {highlight && !isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-terra-500 animate-pulse-slow" />
              )}
              {isActive && !highlight && (
                <ChevronRight size={14} className="text-olive-500" />
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Bottom — Premium CTA */}
      {!isPremium && (
        <div className="mx-3 mb-4">
          <div className="bg-gradient-olive rounded-xl p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Crown size={16} />
              <span className="font-semibold text-sm">Passer Premium</span>
            </div>
            <p className="text-xs text-olive-100 mb-3">
              Génération illimitée, scripts Reels, analyse concurrence...
            </p>
            <NavLink
              to="/premium"
              className="block text-center bg-white text-olive-700 font-semibold text-xs py-2 rounded-lg hover:bg-beige-50 transition-colors"
            >
              Découvrir →
            </NavLink>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 xl:w-64 h-screen bg-white dark:bg-dark-900 border-r border-beige-200 dark:border-dark-700 sticky top-0 flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-white dark:bg-dark-900 z-50 lg:hidden shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
