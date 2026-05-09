import { motion } from 'framer-motion'
import { Users, TrendingUp, Eye, Activity, Sparkles, ArrowRight, Target, Flame } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppStore } from '@/store/appStore'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { TodayContent } from '@/components/dashboard/TodayContent'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { CONTENT_TYPE_EMOJIS, CONTENT_TYPE_LABELS } from '@/types'
import { format, isToday } from 'date-fns'
import { fr } from 'date-fns/locale'

const quickActions = [
  { type: 'motivation' as const, format: 'post' as const },
  { type: 'nutrition' as const, format: 'reel' as const },
  { type: 'citation' as const, format: 'story' as const },
  { type: 'habitudes' as const, format: 'carrousel' as const },
]

export const Dashboard = () => {
  const { stats, generatedContents, isGenerating, generateContent } = useAppStore()

  const todayContents = generatedContents.filter((c) => isToday(new Date(c.createdAt)))
  const recentContents = generatedContents.slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-olive rounded-2xl p-6 text-white relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full -translate-y-12 translate-x-12" />
        <div className="absolute right-12 bottom-0 w-32 h-32 bg-white/5 rounded-full translate-y-8" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Flame size={18} className="text-yellow-300" />
            <Badge variant="beige" size="sm">
              {format(new Date(), 'EEEE d MMMM', { locale: fr })}
            </Badge>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold mb-1">
            Bonjour ! Prêt à créer du contenu viral ? 🚀
          </h2>
          <p className="text-olive-100 text-sm mb-4">
            {todayContents.length > 0
              ? `${todayContents.length} contenu${todayContents.length > 1 ? 's' : ''} généré${todayContents.length > 1 ? 's' : ''} aujourd'hui`
              : "Aucun contenu généré aujourd'hui. Commençons !"}
          </p>
          <Link to="/generator">
            <Button variant="secondary" size="sm" icon={<Sparkles size={16} />}>
              Générer du contenu
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Abonnés"
          value={stats.followers.toLocaleString()}
          growth={stats.followersGrowth}
          icon={<Users size={18} />}
          color="olive"
          delay={0.05}
        />
        <StatsCard
          label="Engagement"
          value={`${stats.engagement}%`}
          growth={stats.engagementGrowth}
          icon={<Activity size={18} />}
          color="terra"
          delay={0.1}
        />
        <StatsCard
          label="Portée hebdo"
          value={stats.reach.toLocaleString()}
          growth={stats.reachGrowth}
          icon={<Eye size={18} />}
          color="blue"
          delay={0.15}
        />
        <StatsCard
          label="Posts / semaine"
          value={stats.postsThisWeek}
          icon={<Target size={18} />}
          color="purple"
          suffix="posts"
          delay={0.2}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's Content */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-dark-800 dark:text-white">
              Contenus du jour {todayContents.length > 0 && `(${todayContents.length})`}
            </h3>
            <Link
              to="/drafts"
              className="text-sm text-olive-600 dark:text-olive-400 hover:underline flex items-center gap-1"
            >
              Voir tout <ArrowRight size={14} />
            </Link>
          </div>

          {todayContents.length > 0 ? (
            todayContents.slice(0, 2).map((c, i) => (
              <TodayContent key={c.id} content={c} index={i} />
            ))
          ) : (
            <Card className="text-center py-12">
              <div className="text-4xl mb-3">✨</div>
              <p className="font-medium text-dark-700 dark:text-dark-200 mb-1">
                Aucun contenu pour aujourd'hui
              </p>
              <p className="text-sm text-dark-400 mb-4">
                Générez votre premier contenu en 1 clic
              </p>
              <Link to="/generator">
                <Button icon={<Sparkles size={16} />}>
                  Générer maintenant
                </Button>
              </Link>
            </Card>
          )}
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          {/* Quick Generate */}
          <Card>
            <h3 className="font-semibold text-dark-800 dark:text-white mb-3">Génération rapide</h3>
            <div className="space-y-2">
              {quickActions.map(({ type, format }) => (
                <motion.button
                  key={`${type}-${format}`}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => generateContent(type, format)}
                  disabled={isGenerating}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-beige-50 dark:bg-dark-700 hover:bg-beige-100 dark:hover:bg-dark-600 transition-all group text-left disabled:opacity-60"
                >
                  <span className="text-lg">{CONTENT_TYPE_EMOJIS[type]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-dark-700 dark:text-dark-200 group-hover:text-dark-900 dark:group-hover:text-white transition-colors truncate">
                      {CONTENT_TYPE_LABELS[type]}
                    </p>
                    <p className="text-xs text-dark-400 dark:text-dark-500 capitalize">{format}</p>
                  </div>
                  <ArrowRight size={16} className="text-dark-300 dark:text-dark-600 group-hover:text-olive-500 transition-colors flex-shrink-0" />
                </motion.button>
              ))}
            </div>
          </Card>

          {/* Performance Tips */}
          <Card gradient="warm" className="dark:!bg-dark-800 dark:!border-dark-700">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} className="text-olive-600 dark:text-olive-400" />
              <h3 className="font-semibold text-dark-800 dark:text-white text-sm">Tips du jour</h3>
            </div>
            <div className="space-y-2.5">
              {[
                { icon: '🕖', text: 'Publiez entre 7h-9h ou 18h-20h pour maximiser la portée' },
                { icon: '❤️', text: 'Répondez à 100% de vos commentaires dans les 60 premières minutes' },
                { icon: '📲', text: 'Utilisez 5-7 Stories interactives par semaine pour booster l\'engagement' },
              ].map((tip, i) => (
                <div key={i} className="flex gap-2.5 items-start">
                  <span className="text-sm flex-shrink-0 mt-0.5">{tip.icon}</span>
                  <p className="text-xs text-dark-600 dark:text-dark-300 leading-relaxed">{tip.text}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Activity */}
          {recentContents.length > 0 && (
            <Card>
              <h3 className="font-semibold text-dark-800 dark:text-white mb-3 text-sm">Récents</h3>
              <div className="space-y-2">
                {recentContents.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 py-2 border-b border-beige-100 dark:border-dark-700 last:border-0">
                    <span className="text-base">{CONTENT_TYPE_EMOJIS[c.type]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-dark-700 dark:text-dark-200 truncate">
                        {c.hook.slice(0, 40)}...
                      </p>
                      <p className="text-xs text-dark-400 dark:text-dark-500">
                        {format(new Date(c.createdAt), 'HH:mm', { locale: fr })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
