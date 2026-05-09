import { motion } from 'framer-motion'
import { Copy, Heart, BookmarkPlus, ExternalLink, Clock, Music, Zap } from 'lucide-react'
import { GeneratedContent, CONTENT_TYPE_LABELS, CONTENT_TYPE_EMOJIS, FORMAT_LABELS } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { ViralityMeter } from '@/components/ui/ViralityMeter'
import { useAppStore } from '@/store/appStore'
import { useState } from 'react'
import clsx from 'clsx'

interface TodayContentProps {
  content: GeneratedContent
  index?: number
}

export const TodayContent = ({ content, index = 0 }: TodayContentProps) => {
  const { toggleFavorite } = useAppStore()
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<'post' | 'reel' | 'story' | 'visual'>('post')

  const copyCaption = async () => {
    await navigator.clipboard.writeText(
      `${content.hook}\n\n${content.caption}\n\n${content.cta}\n\n${content.hashtags.map(h => `#${h}`).join(' ')}`
    )
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const tabs = [
    { id: 'post' as const, label: 'Post' },
    { id: 'reel' as const, label: 'Reel' },
    { id: 'story' as const, label: 'Story' },
    { id: 'visual' as const, label: 'Visuel' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className="bg-white dark:bg-dark-800 rounded-2xl border border-beige-200 dark:border-dark-700 shadow-card overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-beige-100 dark:border-dark-700">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xl">{CONTENT_TYPE_EMOJIS[content.type]}</span>
            <Badge variant="olive">{CONTENT_TYPE_LABELS[content.type]}</Badge>
            <Badge variant="beige">{FORMAT_LABELS[content.format]}</Badge>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => toggleFavorite(content.id)}
              className={clsx(
                'p-2 rounded-xl transition-all',
                content.isFavorite
                  ? 'bg-terra-50 text-terra-500 dark:bg-terra-900/20'
                  : 'hover:bg-beige-100 dark:hover:bg-dark-700 text-dark-400'
              )}
            >
              <Heart size={16} fill={content.isFavorite ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={copyCaption}
              className={clsx(
                'p-2 rounded-xl transition-all',
                copied
                  ? 'bg-olive-50 text-olive-600 dark:bg-olive-900/20'
                  : 'hover:bg-beige-100 dark:hover:bg-dark-700 text-dark-400'
              )}
            >
              <Copy size={16} />
            </button>
          </div>
        </div>
        <ViralityMeter score={content.viralityScore} />
      </div>

      {/* Tabs */}
      <div className="flex px-5 pt-4 gap-1 border-b border-beige-100 dark:border-dark-700">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'px-3 py-1.5 text-xs font-medium rounded-lg mb-3 transition-all',
              activeTab === tab.id
                ? 'bg-olive-600 text-white'
                : 'text-dark-500 dark:text-dark-400 hover:bg-beige-100 dark:hover:bg-dark-700'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="px-5 py-4 space-y-4">
        {activeTab === 'post' && (
          <>
            {/* Hook */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap size={14} className="text-terra-500" />
                <span className="text-xs font-semibold uppercase tracking-wide text-dark-500 dark:text-dark-400">
                  Hook viral
                </span>
              </div>
              <p className="text-sm font-semibold text-dark-800 dark:text-white leading-relaxed bg-terra-50 dark:bg-terra-900/10 rounded-xl px-4 py-3 border-l-4 border-terra-400">
                {content.hook}
              </p>
            </div>

            {/* Caption */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-dark-500 dark:text-dark-400">
                  Légende
                </span>
              </div>
              <p className="text-sm text-dark-700 dark:text-dark-200 leading-relaxed whitespace-pre-line">
                {content.caption}
              </p>
            </div>

            {/* CTA */}
            <div className="bg-olive-50 dark:bg-olive-900/15 rounded-xl px-4 py-3">
              <p className="text-xs font-semibold text-olive-700 dark:text-olive-400 mb-1">
                Appel à l'action
              </p>
              <p className="text-sm text-dark-700 dark:text-dark-200 font-medium">{content.cta}</p>
            </div>

            {/* Hashtags */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-dark-500 dark:text-dark-400 mb-2">
                Hashtags ({content.hashtags.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {content.hashtags.slice(0, 10).map((tag) => (
                  <span
                    key={tag}
                    className="text-xs bg-beige-100 dark:bg-dark-700 text-olive-600 dark:text-olive-400 px-2.5 py-1 rounded-full font-medium"
                  >
                    #{tag}
                  </span>
                ))}
                {content.hashtags.length > 10 && (
                  <span className="text-xs text-dark-400 dark:text-dark-500 px-2.5 py-1">
                    +{content.hashtags.length - 10} autres
                  </span>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'reel' && (
          <div className="space-y-3">
            <div className="bg-beige-50 dark:bg-dark-700 rounded-xl p-4">
              <p className="text-xs font-semibold text-dark-500 dark:text-dark-400 mb-2">Idée de Reel</p>
              <p className="text-sm text-dark-700 dark:text-dark-200 leading-relaxed">{content.reelIdea}</p>
            </div>
            <div className="flex items-center gap-2 bg-beige-50 dark:bg-dark-700 rounded-xl p-4">
              <Music size={16} className="text-olive-500" />
              <div>
                <p className="text-xs font-semibold text-dark-500 dark:text-dark-400">Musique tendance</p>
                <p className="text-sm text-dark-700 dark:text-dark-200">{content.trendingMusic}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'story' && (
          <div className="bg-beige-50 dark:bg-dark-700 rounded-xl p-4">
            <p className="text-xs font-semibold text-dark-500 dark:text-dark-400 mb-2">Idée de Story</p>
            <p className="text-sm text-dark-700 dark:text-dark-200 leading-relaxed">{content.storyIdea}</p>
          </div>
        )}

        {activeTab === 'visual' && (
          <div className="space-y-3">
            <div className="bg-beige-50 dark:bg-dark-700 rounded-xl p-4">
              <p className="text-xs font-semibold text-dark-500 dark:text-dark-400 mb-2">Idée de visuel</p>
              <p className="text-sm text-dark-700 dark:text-dark-200 leading-relaxed">{content.visualIdea}</p>
            </div>
            <div className="bg-beige-50 dark:bg-dark-700 rounded-xl p-4">
              <p className="text-xs font-semibold text-dark-500 dark:text-dark-400 mb-2">Idée de carrousel</p>
              <p className="text-sm text-dark-700 dark:text-dark-200 leading-relaxed">{content.carouselIdea}</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-dark-400 dark:text-dark-500">
          <Clock size={12} />
          <span>Publier à {content.bestPublishTime}</span>
        </div>
        <button className="flex items-center gap-1.5 text-xs font-medium text-olive-600 dark:text-olive-400 hover:text-olive-700 transition-colors">
          <ExternalLink size={13} />
          Exporter
        </button>
      </div>
    </motion.div>
  )
}
