import { Menu, Moon, Sun, Bell, Settings, Key } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useAppStore } from '@/store/appStore'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

interface HeaderProps {
  onMenuToggle: () => void
  title: string
}

export const Header = ({ onMenuToggle, title }: HeaderProps) => {
  const { darkMode, toggleDarkMode, openAIKey, setOpenAIKey } = useAppStore()
  const [showApiModal, setShowApiModal] = useState(false)
  const [apiInput, setApiInput] = useState(openAIKey)
  const today = format(new Date(), 'EEEE d MMMM', { locale: fr })

  const handleSaveKey = () => {
    setOpenAIKey(apiInput)
    setShowApiModal(false)
  }

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-beige-200 dark:border-dark-700 px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onMenuToggle}
              className="lg:hidden p-2 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-xl transition-colors"
            >
              <Menu size={20} className="text-dark-700 dark:text-dark-200" />
            </button>
            <div>
              <h2 className="font-semibold text-dark-800 dark:text-white text-base sm:text-lg leading-none">
                {title}
              </h2>
              <p className="text-xs text-dark-400 dark:text-dark-400 mt-0.5 capitalize hidden sm:block">
                {today}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            {!openAIKey && (
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => setShowApiModal(true)}
                className="flex items-center gap-2 px-3 py-1.5 bg-terra-50 dark:bg-terra-900/20 text-terra-600 dark:text-terra-400 rounded-xl text-xs font-medium hover:bg-terra-100 transition-colors border border-terra-200 dark:border-terra-800"
              >
                <Key size={13} />
                <span className="hidden sm:inline">Clé OpenAI requise</span>
              </motion.button>
            )}

            <button
              onClick={() => setShowApiModal(true)}
              className="p-2 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-xl transition-colors"
              title="Paramètres API"
            >
              <Settings size={18} className="text-dark-500 dark:text-dark-400" />
            </button>

            <button className="p-2 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-xl transition-colors relative">
              <Bell size={18} className="text-dark-500 dark:text-dark-400" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-terra-500 rounded-full" />
            </button>

            <button
              onClick={toggleDarkMode}
              className="p-2 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-xl transition-colors"
            >
              {darkMode ? (
                <Sun size={18} className="text-yellow-400" />
              ) : (
                <Moon size={18} className="text-dark-500" />
              )}
            </button>
          </div>
        </div>
      </header>

      <Modal isOpen={showApiModal} onClose={() => setShowApiModal(false)} title="Configuration OpenAI API" size="sm">
        <div className="p-6 space-y-4">
          <p className="text-sm text-dark-600 dark:text-dark-300">
            Entrez votre clé API OpenAI pour activer la génération de contenu par l'IA.
          </p>
          <div>
            <label className="block text-sm font-medium text-dark-700 dark:text-dark-200 mb-2">
              Clé API OpenAI
            </label>
            <input
              type="password"
              value={apiInput}
              onChange={(e) => setApiInput(e.target.value)}
              placeholder="sk-..."
              className="w-full px-4 py-3 bg-beige-50 dark:bg-dark-700 border border-beige-200 dark:border-dark-600 rounded-xl text-sm text-dark-800 dark:text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-olive-400 transition"
            />
          </div>
          {openAIKey && (
            <p className="text-xs text-olive-600 dark:text-olive-400 flex items-center gap-1">
              <span className="w-2 h-2 bg-olive-500 rounded-full" />
              Clé active — {openAIKey.slice(0, 8)}...
            </p>
          )}
          <div className="flex gap-3 pt-1">
            <Button variant="secondary" onClick={() => setShowApiModal(false)} className="flex-1">
              Annuler
            </Button>
            <Button onClick={handleSaveKey} className="flex-1">
              Sauvegarder
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
