import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Trash2, Bot, User, Sparkles } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { chatWithCoach } from '@/services/openai'
import { ChatMessage } from '@/types'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { nanoid } from '@/store/nanoid'
import clsx from 'clsx'

const QUICK_PROMPTS = [
  "Analyse mes performances Instagram ce mois-ci",
  "Donne-moi 5 idées de Reels viraux pour cette semaine",
  "Comment augmenter mon taux d'engagement ?",
  "Quelle stratégie de contenu pour gagner 1000 abonnés ?",
  "Comment créer un storytelling authentique ?",
  "Quels types de posts fonctionnent le mieux en 2025 ?",
]

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: `Salut ! Je suis **Coach Viral IA** 🌿, ton coach Instagram personnel spécialisé bien-être & naturopathie.

Je suis là pour t'aider à :
- 🚀 Booster ta visibilité et tes abonnés
- 📊 Analyser tes performances
- 💡 Générer des idées de contenus viraux
- 🎯 Affiner ta stratégie Instagram
- ✍️ Créer des posts ultra-engageants

Par où tu veux qu'on commence ? 😊`,
  timestamp: new Date(),
}

export const Coach = () => {
  const { chatHistory, addMessage, clearChat, openAIKey } = useAppStore()
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const allMessages: ChatMessage[] = chatHistory.length > 0 ? chatHistory : [WELCOME_MESSAGE]

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [allMessages])

  const sendMessage = async (text: string = input) => {
    if (!text.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: nanoid(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    }

    addMessage(userMessage)
    setInput('')
    setIsLoading(true)

    try {
      const history = [...allMessages, userMessage]
        .filter((m) => m.id !== 'welcome')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }))

      const response = await chatWithCoach(text.trim(), history)

      const assistantMessage: ChatMessage = {
        id: nanoid(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      }
      addMessage(assistantMessage)
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: nanoid(),
        role: 'assistant',
        content: "Désolé, je rencontre un problème technique. Vérifiez votre clé API OpenAI et réessayez.",
        timestamp: new Date(),
      }
      addMessage(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (!openAIKey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 text-center">
        <div className="text-5xl mb-4">🔑</div>
        <h3 className="font-bold text-xl text-dark-800 dark:text-white mb-2">Clé OpenAI requise</h3>
        <p className="text-dark-500 dark:text-dark-400 max-w-sm">
          Ajoutez votre clé API OpenAI dans les paramètres pour discuter avec le Coach Viral IA.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] min-h-[500px]">
      {/* Coach Header */}
      <Card className="mb-4 !p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-olive rounded-xl flex items-center justify-center shadow-olive">
              <Bot size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-dark-800 dark:text-white">Coach Viral IA</h3>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-olive-500 rounded-full animate-pulse" />
                <span className="text-xs text-olive-600 dark:text-olive-400">En ligne · Expert Instagram bien-être</span>
              </div>
            </div>
          </div>
          {chatHistory.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              icon={<Trash2 size={14} />}
              onClick={clearChat}
            >
              Effacer
            </Button>
          )}
        </div>
      </Card>

      {/* Quick prompts */}
      {chatHistory.length === 0 && (
        <div className="mb-4 overflow-x-auto">
          <div className="flex gap-2 pb-1">
            {QUICK_PROMPTS.map((prompt, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => sendMessage(prompt)}
                className="flex-shrink-0 px-3.5 py-2 bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 rounded-xl text-sm text-dark-600 dark:text-dark-300 hover:border-olive-400 dark:hover:border-olive-600 hover:text-olive-700 dark:hover:text-olive-400 transition-all whitespace-nowrap"
              >
                <Sparkles size={12} className="inline mr-1.5 text-olive-500" />
                {prompt}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-2">
        <AnimatePresence initial={false}>
          {allMessages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={clsx('flex gap-3', message.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
            >
              <div
                className={clsx(
                  'w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center',
                  message.role === 'assistant'
                    ? 'bg-gradient-olive shadow-olive'
                    : 'bg-beige-200 dark:bg-dark-700'
                )}
              >
                {message.role === 'assistant' ? (
                  <Bot size={16} className="text-white" />
                ) : (
                  <User size={16} className="text-dark-600 dark:text-dark-300" />
                )}
              </div>

              <div
                className={clsx(
                  'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                  message.role === 'assistant'
                    ? 'bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 text-dark-700 dark:text-dark-200'
                    : 'bg-gradient-olive text-white'
                )}
              >
                {message.content.split('\n').map((line, i) => {
                  const bold = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  return (
                    <p
                      key={i}
                      className={i > 0 ? 'mt-1' : ''}
                      dangerouslySetInnerHTML={{ __html: bold }}
                    />
                  )
                })}
                <p className={clsx(
                  'text-xs mt-1.5',
                  message.role === 'assistant' ? 'text-dark-400 dark:text-dark-500' : 'text-olive-200'
                )}>
                  {new Date(message.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-olive shadow-olive flex-shrink-0 flex items-center justify-center">
              <Bot size={16} className="text-white" />
            </div>
            <div className="bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 rounded-2xl px-4 py-3">
              <div className="flex gap-1 items-center h-5">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.5, delay: i * 0.1, repeat: Infinity }}
                    className="w-2 h-2 bg-olive-400 rounded-full"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="mt-4">
        <div className="flex gap-3 items-end bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 rounded-2xl p-3">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Pose ta question au Coach Viral IA... (Entrée pour envoyer)"
            rows={1}
            style={{ resize: 'none' }}
            className="flex-1 bg-transparent text-sm text-dark-800 dark:text-white placeholder-dark-400 focus:outline-none min-h-[36px] max-h-32 overflow-y-auto"
          />
          <Button
            onClick={() => sendMessage()}
            loading={isLoading}
            disabled={!input.trim()}
            size="sm"
            className="flex-shrink-0"
            icon={<Send size={15} />}
          >
            Envoyer
          </Button>
        </div>
        <p className="text-center text-xs text-dark-400 dark:text-dark-500 mt-2">
          Shift+Entrée pour un saut de ligne
        </p>
      </div>
    </div>
  )
}
