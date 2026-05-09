import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Hash,
  Zap,
  Film,
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  Wand2,
  AlignLeft,
} from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { TodayContent } from '@/components/dashboard/TodayContent'
import { Modal } from '@/components/ui/Modal'
import { ContentSkeleton } from '@/components/ui/Skeleton'
import {
  ContentType,
  ContentFormat,
  CONTENT_TYPE_LABELS,
  CONTENT_TYPE_EMOJIS,
  FORMAT_LABELS,
} from '@/types'
import { generateHashtags, generateHooks, generateReelScript, rewritePost } from '@/services/openai'
import clsx from 'clsx'

const contentTypes: ContentType[] = [
  'motivation', 'storytelling', 'nutrition', 'sport', 'challenge',
  'citation', 'wellbeing', 'erreurs', 'transformation', 'habitudes',
  'mindset', 'routine', 'educatif', 'viral', 'vente', 'premium',
]

const formats: ContentFormat[] = ['post', 'reel', 'carrousel', 'story']

type Tab = 'content' | 'hooks' | 'hashtags' | 'reel' | 'rewrite'

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'content', label: 'Contenu complet', icon: <Sparkles size={16} /> },
  { id: 'hooks', label: 'Hooks viraux', icon: <Zap size={16} /> },
  { id: 'hashtags', label: 'Hashtags', icon: <Hash size={16} /> },
  { id: 'reel', label: 'Script Reel', icon: <Film size={16} /> },
  { id: 'rewrite', label: 'Réécriture', icon: <RefreshCw size={16} /> },
]

export const Generator = () => {
  const { openAIKey, isGenerating, generateContent, generatedContents } = useAppStore()

  const [activeTab, setActiveTab] = useState<Tab>('content')
  const [selectedType, setSelectedType] = useState<ContentType>('motivation')
  const [selectedFormat, setSelectedFormat] = useState<ContentFormat>('post')
  const [showTypeSelect, setShowTypeSelect] = useState(false)

  // Hooks
  const [hookTopic, setHookTopic] = useState('')
  const [generatedHooks, setGeneratedHooks] = useState<string[]>([])
  const [hooksLoading, setHooksLoading] = useState(false)

  // Hashtags
  const [hashNiche, setHashNiche] = useState('bien-être, naturopathie')
  const [hashType, setHashType] = useState('motivation')
  const [generatedHashtags, setGeneratedHashtags] = useState<string[]>([])
  const [hashLoading, setHashLoading] = useState(false)

  // Reel script
  const [reelTopic, setReelTopic] = useState('')
  const [reelDuration, setReelDuration] = useState(30)
  const [reelScript, setReelScript] = useState<Record<string, unknown> | null>(null)
  const [reelLoading, setReelLoading] = useState(false)

  // Rewrite
  const [originalText, setOriginalText] = useState('')
  const [rewrittenText, setRewrittenText] = useState('')
  const [rewriteLoading, setRewriteLoading] = useState(false)

  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copyText = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleGenerateHooks = async () => {
    if (!hookTopic.trim()) return
    setHooksLoading(true)
    try {
      const hooks = await generateHooks(hookTopic)
      setGeneratedHooks(hooks)
    } catch (e) {
      console.error(e)
    } finally {
      setHooksLoading(false)
    }
  }

  const handleGenerateHashtags = async () => {
    setHashLoading(true)
    try {
      const tags = await generateHashtags(hashNiche, hashType)
      setGeneratedHashtags(tags)
    } catch (e) {
      console.error(e)
    } finally {
      setHashLoading(false)
    }
  }

  const handleGenerateReel = async () => {
    if (!reelTopic.trim()) return
    setReelLoading(true)
    try {
      const script = await generateReelScript(reelTopic, reelDuration)
      setReelScript(script)
    } catch (e) {
      console.error(e)
    } finally {
      setReelLoading(false)
    }
  }

  const handleRewrite = async () => {
    if (!originalText.trim()) return
    setRewriteLoading(true)
    try {
      const result = await rewritePost(originalText)
      setRewrittenText(result)
    } catch (e) {
      console.error(e)
    } finally {
      setRewriteLoading(false)
    }
  }

  const lastContent = generatedContents[0]

  if (!openAIKey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 text-center">
        <div className="text-5xl mb-4">🔑</div>
        <h3 className="font-bold text-xl text-dark-800 dark:text-white mb-2">Clé OpenAI requise</h3>
        <p className="text-dark-500 dark:text-dark-400 max-w-sm mb-4">
          Pour utiliser le générateur IA, ajoutez votre clé API OpenAI dans les paramètres (icône ⚙️ en haut à droite).
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all',
              activeTab === tab.id
                ? 'bg-olive-600 text-white shadow-olive'
                : 'bg-white dark:bg-dark-800 text-dark-600 dark:text-dark-300 border border-beige-200 dark:border-dark-700 hover:border-olive-300 dark:hover:border-olive-700'
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* CONTENT TAB */}
        {activeTab === 'content' && (
          <motion.div key="content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Controls */}
              <div className="space-y-4">
                <Card>
                  <h3 className="font-semibold text-dark-800 dark:text-white mb-4">Configuration</h3>

                  {/* Type selector */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-200 mb-2">
                      Type de contenu
                    </label>
                    <button
                      onClick={() => setShowTypeSelect(!showTypeSelect)}
                      className="w-full flex items-center justify-between px-4 py-3 bg-beige-50 dark:bg-dark-700 border border-beige-200 dark:border-dark-600 rounded-xl text-sm hover:border-olive-400 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <span>{CONTENT_TYPE_EMOJIS[selectedType]}</span>
                        <span className="text-dark-700 dark:text-dark-200">{CONTENT_TYPE_LABELS[selectedType]}</span>
                      </span>
                      <ChevronDown size={16} className={clsx('text-dark-400 transition-transform', showTypeSelect && 'rotate-180')} />
                    </button>
                    <AnimatePresence>
                      {showTypeSelect && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mt-2 bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 rounded-xl shadow-lg overflow-y-auto max-h-64 z-10"
                        >
                          {contentTypes.map((type) => (
                            <button
                              key={type}
                              onClick={() => { setSelectedType(type); setShowTypeSelect(false) }}
                              className={clsx(
                                'w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-beige-50 dark:hover:bg-dark-700 transition-colors text-left',
                                selectedType === type && 'bg-olive-50 dark:bg-olive-900/20 text-olive-700 dark:text-olive-300'
                              )}
                            >
                              <span>{CONTENT_TYPE_EMOJIS[type]}</span>
                              {CONTENT_TYPE_LABELS[type]}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Format selector */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-200 mb-2">
                      Format
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {formats.map((f) => (
                        <button
                          key={f}
                          onClick={() => setSelectedFormat(f)}
                          className={clsx(
                            'px-3 py-2 rounded-xl text-sm font-medium transition-all border',
                            selectedFormat === f
                              ? 'bg-olive-600 text-white border-olive-600'
                              : 'bg-beige-50 dark:bg-dark-700 text-dark-600 dark:text-dark-300 border-beige-200 dark:border-dark-600 hover:border-olive-300'
                          )}
                        >
                          {FORMAT_LABELS[f]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={() => generateContent(selectedType, selectedFormat)}
                    loading={isGenerating}
                    icon={<Sparkles size={16} />}
                    className="w-full"
                    size="lg"
                  >
                    {isGenerating ? 'Génération en cours...' : 'Générer le contenu'}
                  </Button>

                  <p className="text-xs text-center text-dark-400 dark:text-dark-500 mt-3">
                    Propulsé par GPT-4o mini
                  </p>
                </Card>

                {/* Recent types */}
                <Card padding="sm">
                  <div className="px-1 py-1">
                    <p className="text-xs font-semibold text-dark-500 dark:text-dark-400 px-3 py-2">
                      Générations récentes
                    </p>
                    {generatedContents.slice(0, 5).map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-beige-50 dark:hover:bg-dark-700 transition-colors"
                      >
                        <span className="text-sm">{CONTENT_TYPE_EMOJIS[c.type]}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-dark-700 dark:text-dark-200 truncate">
                            {c.hook.slice(0, 35)}...
                          </p>
                        </div>
                        <Badge variant="beige" size="sm">{FORMAT_LABELS[c.format]}</Badge>
                      </div>
                    ))}
                    {generatedContents.length === 0 && (
                      <p className="text-xs text-dark-400 px-3 py-2">Aucune génération pour l'instant</p>
                    )}
                  </div>
                </Card>
              </div>

              {/* Result */}
              <div className="lg:col-span-2">
                {isGenerating ? (
                  <Card padding="none">
                    <ContentSkeleton />
                  </Card>
                ) : lastContent ? (
                  <TodayContent content={lastContent} />
                ) : (
                  <Card className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="text-5xl mb-4">🪄</div>
                    <h3 className="font-semibold text-dark-700 dark:text-dark-200 mb-2">
                      Votre contenu apparaîtra ici
                    </h3>
                    <p className="text-sm text-dark-400 dark:text-dark-500">
                      Sélectionnez un type et un format, puis cliquez sur "Générer"
                    </p>
                  </Card>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* HOOKS TAB */}
        {activeTab === 'hooks' && (
          <motion.div key="hooks" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <Card>
              <h3 className="font-semibold text-dark-800 dark:text-white mb-4">Générateur de hooks viraux</h3>
              <div className="flex gap-3">
                <input
                  value={hookTopic}
                  onChange={(e) => setHookTopic(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleGenerateHooks()}
                  placeholder="Ex: perte de poids, énergie le matin, alimentation saine..."
                  className="flex-1 px-4 py-3 bg-beige-50 dark:bg-dark-700 border border-beige-200 dark:border-dark-600 rounded-xl text-sm text-dark-800 dark:text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-olive-400 transition"
                />
                <Button onClick={handleGenerateHooks} loading={hooksLoading} icon={<Zap size={16} />}>
                  Générer
                </Button>
              </div>
            </Card>

            {hooksLoading && (
              <div className="space-y-3">
                {[1,2,3,4,5].map(i => <Card key={i} padding="sm"><div className="h-12 bg-beige-200 dark:bg-dark-700 rounded-lg animate-pulse" /></Card>)}
              </div>
            )}

            {generatedHooks.length > 0 && (
              <div className="space-y-3">
                {generatedHooks.map((hook, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 rounded-2xl px-5 py-4 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-lg font-bold text-terra-400">#{i + 1}</span>
                      <p className="text-sm text-dark-700 dark:text-dark-200 leading-relaxed">{hook}</p>
                    </div>
                    <button
                      onClick={() => copyText(hook, `hook-${i}`)}
                      className="flex-shrink-0 p-2 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
                    >
                      {copiedId === `hook-${i}` ? (
                        <Check size={16} className="text-olive-500" />
                      ) : (
                        <Copy size={16} className="text-dark-400" />
                      )}
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* HASHTAGS TAB */}
        {activeTab === 'hashtags' && (
          <motion.div key="hashtags" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <Card>
              <h3 className="font-semibold text-dark-800 dark:text-white mb-4">Générateur de hashtags</h3>
              <div className="grid sm:grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-xs font-medium text-dark-600 dark:text-dark-300 mb-1.5">Niche</label>
                  <input
                    value={hashNiche}
                    onChange={(e) => setHashNiche(e.target.value)}
                    placeholder="naturopathie, bien-être..."
                    className="w-full px-4 py-2.5 bg-beige-50 dark:bg-dark-700 border border-beige-200 dark:border-dark-600 rounded-xl text-sm text-dark-800 dark:text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-olive-400 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-dark-600 dark:text-dark-300 mb-1.5">Type de contenu</label>
                  <input
                    value={hashType}
                    onChange={(e) => setHashType(e.target.value)}
                    placeholder="motivation, nutrition..."
                    className="w-full px-4 py-2.5 bg-beige-50 dark:bg-dark-700 border border-beige-200 dark:border-dark-600 rounded-xl text-sm text-dark-800 dark:text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-olive-400 transition"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleGenerateHashtags} loading={hashLoading} icon={<Hash size={16} />} className="flex-1">
                  Générer 30 hashtags optimisés
                </Button>
                {generatedHashtags.length > 0 && (
                  <Button
                    variant="secondary"
                    onClick={() => copyText(generatedHashtags.map(h => `#${h}`).join(' '), 'all-tags')}
                    icon={copiedId === 'all-tags' ? <Check size={16} /> : <Copy size={16} />}
                  >
                    Copier tout
                  </Button>
                )}
              </div>
            </Card>

            {generatedHashtags.length > 0 && (
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-dark-700 dark:text-dark-200">
                    {generatedHashtags.length} hashtags générés
                  </h4>
                  <Badge variant="olive">{generatedHashtags.length} tags</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {generatedHashtags.map((tag, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.02 }}
                      onClick={() => copyText(`#${tag}`, `tag-${i}`)}
                      className={clsx(
                        'text-sm px-3 py-1.5 rounded-full font-medium transition-all',
                        copiedId === `tag-${i}`
                          ? 'bg-olive-600 text-white'
                          : 'bg-beige-100 dark:bg-dark-700 text-olive-700 dark:text-olive-400 hover:bg-olive-100 dark:hover:bg-olive-900/30'
                      )}
                    >
                      #{tag}
                    </motion.button>
                  ))}
                </div>
              </Card>
            )}
          </motion.div>
        )}

        {/* REEL SCRIPT TAB */}
        {activeTab === 'reel' && (
          <motion.div key="reel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <Card>
              <h3 className="font-semibold text-dark-800 dark:text-white mb-4">Générateur de script Reel</h3>
              <div className="grid sm:grid-cols-3 gap-3 mb-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-dark-600 dark:text-dark-300 mb-1.5">Sujet du Reel</label>
                  <input
                    value={reelTopic}
                    onChange={(e) => setReelTopic(e.target.value)}
                    placeholder="Ex: 5 habitudes matinales pour booster son énergie"
                    className="w-full px-4 py-2.5 bg-beige-50 dark:bg-dark-700 border border-beige-200 dark:border-dark-600 rounded-xl text-sm text-dark-800 dark:text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-olive-400 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-dark-600 dark:text-dark-300 mb-1.5">Durée (secondes)</label>
                  <select
                    value={reelDuration}
                    onChange={(e) => setReelDuration(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-beige-50 dark:bg-dark-700 border border-beige-200 dark:border-dark-600 rounded-xl text-sm text-dark-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-olive-400 transition"
                  >
                    {[15, 30, 60, 90].map(d => (
                      <option key={d} value={d}>{d}s</option>
                    ))}
                  </select>
                </div>
              </div>
              <Button onClick={handleGenerateReel} loading={reelLoading} icon={<Film size={16} />}>
                Générer le script
              </Button>
            </Card>

            {reelScript && (
              <Card>
                <div className="space-y-4">
                  <div>
                    <Badge variant="terra" className="mb-2">Titre</Badge>
                    <h4 className="font-bold text-dark-800 dark:text-white">{String(reelScript.title ?? '')}</h4>
                  </div>
                  <div className="bg-terra-50 dark:bg-terra-900/10 rounded-xl p-4">
                    <p className="text-xs font-semibold text-terra-600 dark:text-terra-400 mb-1">Hook (3 premières secondes)</p>
                    <p className="text-sm text-dark-700 dark:text-dark-200">{String(reelScript.hook ?? '')}</p>
                  </div>
                  {Array.isArray(reelScript.scenes) && reelScript.scenes.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-dark-500 dark:text-dark-400 mb-3">Scènes</p>
                      <div className="space-y-2">
                        {(reelScript.scenes as Record<string, unknown>[]).map((scene, i) => (
                          <div key={i} className="flex gap-3 items-start bg-beige-50 dark:bg-dark-700 rounded-xl p-3">
                            <span className="text-xs font-bold text-olive-600 dark:text-olive-400 bg-olive-100 dark:bg-olive-900/30 px-2 py-1 rounded-lg flex-shrink-0">
                              {String(scene.second ?? '')}s
                            </span>
                            <div className="space-y-1 flex-1">
                              {scene.text != null && <p className="text-sm font-medium text-dark-700 dark:text-dark-200">📺 {String(scene.text)}</p>}
                              {scene.voiceover != null && <p className="text-xs text-dark-500 dark:text-dark-400">🎤 {String(scene.voiceover)}</p>}
                              {scene.visual != null && <p className="text-xs text-dark-400 dark:text-dark-500 italic">{String(scene.visual)}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {reelScript.cta != null && (
                    <div className="bg-olive-50 dark:bg-olive-900/15 rounded-xl p-3">
                      <p className="text-xs font-semibold text-olive-700 dark:text-olive-400 mb-1">CTA final</p>
                      <p className="text-sm text-dark-700 dark:text-dark-200">{String(reelScript.cta)}</p>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </motion.div>
        )}

        {/* REWRITE TAB */}
        {activeTab === 'rewrite' && (
          <motion.div key="rewrite" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <AlignLeft size={16} className="text-terra-500" />
                  <h3 className="font-semibold text-dark-800 dark:text-white">Post original</h3>
                </div>
                <textarea
                  value={originalText}
                  onChange={(e) => setOriginalText(e.target.value)}
                  placeholder="Collez votre post Instagram à réécrire..."
                  rows={10}
                  className="w-full px-4 py-3 bg-beige-50 dark:bg-dark-700 border border-beige-200 dark:border-dark-600 rounded-xl text-sm text-dark-800 dark:text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-olive-400 transition resize-none"
                />
                <Button
                  onClick={handleRewrite}
                  loading={rewriteLoading}
                  icon={<Wand2 size={16} />}
                  className="w-full mt-3"
                >
                  Réécrire de manière virale
                </Button>
              </Card>

              <Card>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-olive-500" />
                    <h3 className="font-semibold text-dark-800 dark:text-white">Version améliorée</h3>
                  </div>
                  {rewrittenText && (
                    <button
                      onClick={() => copyText(rewrittenText, 'rewritten')}
                      className="p-1.5 hover:bg-beige-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
                    >
                      {copiedId === 'rewritten' ? (
                        <Check size={16} className="text-olive-500" />
                      ) : (
                        <Copy size={16} className="text-dark-400" />
                      )}
                    </button>
                  )}
                </div>
                {rewriteLoading ? (
                  <div className="space-y-3">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="h-4 bg-beige-200 dark:bg-dark-700 rounded animate-pulse" />
                    ))}
                  </div>
                ) : rewrittenText ? (
                  <p className="text-sm text-dark-700 dark:text-dark-200 leading-relaxed whitespace-pre-line">
                    {rewrittenText}
                  </p>
                ) : (
                  <div className="flex flex-col items-center justify-center h-40 text-center">
                    <span className="text-3xl mb-2">✍️</span>
                    <p className="text-sm text-dark-400 dark:text-dark-500">
                      Votre post réécrit apparaîtra ici
                    </p>
                  </div>
                )}
              </Card>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
