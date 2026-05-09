import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, BookmarkCheck, Trash2, Search, Filter, Copy, Check } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ViralityMeter } from '@/components/ui/ViralityMeter'
import { TodayContent } from '@/components/dashboard/TodayContent'
import { Modal } from '@/components/ui/Modal'
import { CONTENT_TYPE_EMOJIS, CONTENT_TYPE_LABELS, FORMAT_LABELS, ContentType, ContentFormat } from '@/types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import clsx from 'clsx'

type FilterType = 'all' | 'favorites' | 'drafts'

export const Drafts = () => {
  const { generatedContents, toggleFavorite, toggleDraft, deleteContent } = useAppStore()
  const [filter, setFilter] = useState<FilterType>('all')
  const [typeFilter, setTypeFilter] = useState<ContentType | 'all'>('all')
  const [formatFilter, setFormatFilter] = useState<ContentFormat | 'all'>('all')
  const [search, setSearch] = useState('')
  const [selectedContent, setSelectedContent] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const filtered = generatedContents.filter((c) => {
    if (filter === 'favorites' && !c.isFavorite) return false
    if (filter === 'drafts' && !c.isDraft) return false
    if (typeFilter !== 'all' && c.type !== typeFilter) return false
    if (formatFilter !== 'all' && c.format !== formatFilter) return false
    if (search && !c.hook.toLowerCase().includes(search.toLowerCase()) && !c.caption.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const selectedItem = selectedContent ? generatedContents.find(c => c.id === selectedContent) : null

  const copyContent = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-5">
      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher dans vos contenus..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 rounded-xl text-sm text-dark-800 dark:text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-olive-400 transition"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'favorites', 'drafts'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                'px-3 py-2 rounded-xl text-sm font-medium transition-all border',
                filter === f
                  ? 'bg-olive-600 text-white border-olive-600'
                  : 'bg-white dark:bg-dark-800 text-dark-600 dark:text-dark-300 border-beige-200 dark:border-dark-700'
              )}
            >
              {f === 'all' ? 'Tous' : f === 'favorites' ? '❤️ Favoris' : '📝 Brouillons'}
            </button>
          ))}
        </div>
      </div>

      {/* Type + Format Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setTypeFilter('all')}
          className={clsx(
            'flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border',
            typeFilter === 'all'
              ? 'bg-dark-800 text-white border-dark-800 dark:bg-white dark:text-dark-800'
              : 'bg-white dark:bg-dark-800 text-dark-600 dark:text-dark-300 border-beige-200 dark:border-dark-700'
          )}
        >
          Tous types
        </button>
        {(['motivation', 'nutrition', 'sport', 'mindset', 'habitudes', 'citation', 'viral'] as ContentType[]).map((type) => (
          <button
            key={type}
            onClick={() => setTypeFilter(type === typeFilter ? 'all' : type)}
            className={clsx(
              'flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border',
              typeFilter === type
                ? 'bg-olive-600 text-white border-olive-600'
                : 'bg-white dark:bg-dark-800 text-dark-600 dark:text-dark-300 border-beige-200 dark:border-dark-700'
            )}
          >
            {CONTENT_TYPE_EMOJIS[type]} {CONTENT_TYPE_LABELS[type]}
          </button>
        ))}
      </div>

      {/* Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-dark-500 dark:text-dark-400">
          {filtered.length} contenu{filtered.length !== 1 ? 's' : ''}
        </p>
        <div className="flex items-center gap-1 text-xs text-dark-400 dark:text-dark-500">
          <Filter size={12} />
          {filter !== 'all' || typeFilter !== 'all' ? 'Filtres actifs' : 'Aucun filtre'}
        </div>
      </div>

      {/* Content Grid */}
      {filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((content, i) => (
              <motion.div
                key={content.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ delay: i * 0.04 }}
                className="bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all group"
              >
                {/* Card Header */}
                <div className="p-4 border-b border-beige-100 dark:border-dark-700">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg">{CONTENT_TYPE_EMOJIS[content.type]}</span>
                      <Badge variant="olive" size="sm">{CONTENT_TYPE_LABELS[content.type]}</Badge>
                      <Badge variant="beige" size="sm">{FORMAT_LABELS[content.format]}</Badge>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => copyContent(content.id, `${content.hook}\n\n${content.caption}\n\n${content.cta}`)}
                        className="p-1.5 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
                      >
                        {copiedId === content.id ? (
                          <Check size={14} className="text-olive-500" />
                        ) : (
                          <Copy size={14} className="text-dark-400" />
                        )}
                      </button>
                      <button
                        onClick={() => toggleFavorite(content.id)}
                        className={clsx(
                          'p-1.5 rounded-lg transition-colors',
                          content.isFavorite ? 'text-red-500 bg-red-50 dark:bg-red-900/20' : 'hover:bg-beige-100 dark:hover:bg-dark-700 text-dark-400'
                        )}
                      >
                        <Heart size={14} fill={content.isFavorite ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        onClick={() => toggleDraft(content.id)}
                        className={clsx(
                          'p-1.5 rounded-lg transition-colors',
                          content.isDraft ? 'text-olive-600 bg-olive-50 dark:bg-olive-900/20' : 'hover:bg-beige-100 dark:hover:bg-dark-700 text-dark-400'
                        )}
                      >
                        <BookmarkCheck size={14} />
                      </button>
                      <button
                        onClick={() => deleteContent(content.id)}
                        className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-dark-400 hover:text-red-500 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <ViralityMeter score={content.viralityScore} />
                </div>

                {/* Card Body */}
                <button
                  onClick={() => setSelectedContent(content.id)}
                  className="w-full p-4 text-left hover:bg-beige-50 dark:hover:bg-dark-700/50 transition-colors"
                >
                  <p className="text-sm font-semibold text-dark-700 dark:text-dark-200 line-clamp-2 mb-2">
                    {content.hook}
                  </p>
                  <p className="text-xs text-dark-500 dark:text-dark-400 line-clamp-2 mb-3">
                    {content.caption}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {content.hashtags.slice(0, 4).map((tag) => (
                      <span key={tag} className="text-xs text-olive-600 dark:text-olive-400">#{tag}</span>
                    ))}
                    {content.hashtags.length > 4 && (
                      <span className="text-xs text-dark-400">+{content.hashtags.length - 4}</span>
                    )}
                  </div>
                </button>

                {/* Card Footer */}
                <div className="px-4 pb-3 flex items-center justify-between text-xs text-dark-400 dark:text-dark-500">
                  <span>{format(new Date(content.createdAt), 'dd MMM HH:mm', { locale: fr })}</span>
                  <span>Publier à {content.bestPublishTime}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <Card className="text-center py-16">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="font-semibold text-dark-700 dark:text-dark-200 mb-2">Aucun contenu trouvé</h3>
          <p className="text-sm text-dark-400 dark:text-dark-500">
            {search ? 'Essayez une autre recherche' : 'Générez votre premier contenu depuis le Générateur IA'}
          </p>
        </Card>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={!!selectedContent}
        onClose={() => setSelectedContent(null)}
        size="lg"
        title="Contenu complet"
      >
        {selectedItem && (
          <div className="p-4">
            <TodayContent content={selectedItem} />
          </div>
        )}
      </Modal>
    </div>
  )
}
