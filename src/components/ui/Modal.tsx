import { motion, AnimatePresence } from 'framer-motion'
import { ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

export const Modal = ({ isOpen, onClose, title, children, size = 'md' }: ModalProps) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4`}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className={`w-full ${sizes[size]} bg-white dark:bg-dark-800 rounded-2xl shadow-2xl overflow-hidden`}
          >
            {title && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-beige-200 dark:border-dark-700">
                <h3 className="font-semibold text-dark-800 dark:text-beige-50">{title}</h3>
                <button
                  onClick={onClose}
                  className="p-1.5 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
                >
                  <X size={18} className="text-dark-500" />
                </button>
              </div>
            )}
            <div className="overflow-y-auto max-h-[80vh]">{children}</div>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
)
