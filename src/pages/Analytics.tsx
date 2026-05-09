import { motion } from 'framer-motion'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { useAppStore } from '@/store/appStore'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { TrendingUp, Heart, MessageCircle, Share2, Eye } from 'lucide-react'

const followerData = [
  { date: 'Jan', followers: 1820, engagement: 3.2 },
  { date: 'Fév', followers: 2050, engagement: 3.8 },
  { date: 'Mar', followers: 2180, engagement: 4.1 },
  { date: 'Avr', followers: 2390, engagement: 3.9 },
  { date: 'Mai', followers: 2620, engagement: 4.5 },
  { date: 'Jun', followers: 2847, engagement: 4.7 },
]

const contentPerformance = [
  { type: 'Motivation', views: 4200, likes: 380, saves: 210 },
  { type: 'Nutrition', views: 3800, likes: 290, saves: 180 },
  { type: 'Sport', views: 5100, likes: 420, saves: 240 },
  { type: 'Mindset', views: 3200, likes: 260, saves: 150 },
  { type: 'Routine', views: 4800, likes: 360, saves: 200 },
  { type: 'Citation', views: 6200, likes: 510, saves: 310 },
]

const contentTypeData = [
  { name: 'Reels', value: 45, color: '#6B7C4A' },
  { name: 'Posts', value: 30, color: '#C4623A' },
  { name: 'Stories', value: 15, color: '#EDE8DC' },
  { name: 'Carrousels', value: 10, color: '#2A2A2A' },
]

const weeklyHours = [
  { hour: '6h', reach: 120 },
  { hour: '7h', reach: 340 },
  { hour: '8h', reach: 480 },
  { hour: '9h', reach: 320 },
  { hour: '12h', reach: 290 },
  { hour: '17h', reach: 410 },
  { hour: '18h', reach: 580 },
  { hour: '19h', reach: 520 },
  { hour: '20h', reach: 380 },
  { hour: '21h', reach: 200 },
]

const CustomTooltip = ({ active, payload, label }: Record<string, unknown>) => {
  if (!(active as boolean) || !(payload as unknown[])) return null
  return (
    <div className="bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 rounded-xl p-3 shadow-card text-xs">
      <p className="font-medium text-dark-700 dark:text-dark-200 mb-1">{label as string}</p>
      {(payload as Array<{ name: string; value: number; color: string }>).map((entry, i) => (
        <p key={i} style={{ color: entry.color }}>
          {entry.name}: {entry.value.toLocaleString()}
        </p>
      ))}
    </div>
  )
}

export const Analytics = () => {
  const { stats, generatedContents } = useAppStore()

  const totalGenerated = generatedContents.length
  const favorites = generatedContents.filter(c => c.isFavorite).length
  const avgVirality = generatedContents.length > 0
    ? (generatedContents.reduce((s, c) => s + c.viralityScore, 0) / generatedContents.length).toFixed(1)
    : '0'

  return (
    <div className="space-y-6">
      {/* Summary Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-4"
      >
        {[
          { label: 'Likes moy.', value: stats.avgLikes, icon: <Heart size={16} />, color: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
          { label: 'Commentaires moy.', value: stats.avgComments, icon: <MessageCircle size={16} />, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Partages moy.', value: stats.avgShares, icon: <Share2 size={16} />, color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20' },
          { label: 'Score viral moy.', value: `${avgVirality}/5`, icon: <TrendingUp size={16} />, color: 'text-olive-600 bg-olive-100 dark:bg-olive-900/20' },
        ].map((item, i) => (
          <Card key={i} className="!p-4">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-3 ${item.color}`}>
              {item.icon}
            </div>
            <div className="text-xl font-bold text-dark-800 dark:text-white">{item.value}</div>
            <div className="text-xs text-dark-500 dark:text-dark-400 mt-0.5">{item.label}</div>
          </Card>
        ))}
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Follower Growth */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-dark-800 dark:text-white">Croissance des abonnés</h3>
                <p className="text-xs text-dark-400 mt-0.5">6 derniers mois</p>
              </div>
              <Badge variant="olive" dot>+{stats.followersGrowth}% ce mois</Badge>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={followerData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
                <defs>
                  <linearGradient id="colorFollowers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6B7C4A" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6B7C4A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5F0E8" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9e9e9e' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9e9e9e' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="followers"
                  name="Abonnés"
                  stroke="#6B7C4A"
                  strokeWidth={2.5}
                  fill="url(#colorFollowers)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Content Type Distribution */}
        <Card>
          <h3 className="font-semibold text-dark-800 dark:text-white mb-6">Répartition contenus</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={contentTypeData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={75}
                paddingAngle={3}
                dataKey="value"
              >
                {contentTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, name: string) => [`${value}%`, name]}
                contentStyle={{
                  background: 'white',
                  border: '1px solid #EDE8DC',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {contentTypeData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-dark-600 dark:text-dark-300">{item.name}</span>
                </div>
                <span className="font-medium text-dark-800 dark:text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Content Performance by Type */}
        <Card>
          <h3 className="font-semibold text-dark-800 dark:text-white mb-6">Performance par type de contenu</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={contentPerformance} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F0E8" />
              <XAxis dataKey="type" tick={{ fontSize: 10, fill: '#9e9e9e' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9e9e9e' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="views" name="Vues" fill="#6B7C4A" radius={[4, 4, 0, 0]} />
              <Bar dataKey="likes" name="Likes" fill="#C4623A" radius={[4, 4, 0, 0]} />
              <Bar dataKey="saves" name="Sauvegardes" fill="#EDE8DC" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Best Publishing Hours */}
        <Card>
          <h3 className="font-semibold text-dark-800 dark:text-white mb-2">Meilleurs horaires de publication</h3>
          <p className="text-xs text-dark-400 dark:text-dark-500 mb-4">Portée moyenne par heure</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyHours} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F0E8" />
              <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#9e9e9e' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9e9e9e' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="reach" name="Portée" radius={[4, 4, 0, 0]}>
                {weeklyHours.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.reach >= 500 ? '#6B7C4A' : entry.reach >= 400 ? '#90a350' : '#EDE8DC'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-3 text-xs">
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-olive-600" />Excellent</div>
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-olive-400" />Bon</div>
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-beige-300" />Moyen</div>
          </div>
        </Card>
      </div>

      {/* App Stats */}
      <Card gradient="warm" className="dark:!bg-dark-800 dark:!border-dark-700">
        <div className="flex items-center gap-2 mb-4">
          <Eye size={16} className="text-olive-600 dark:text-olive-400" />
          <h3 className="font-semibold text-dark-800 dark:text-white">Statistiques VitalBoost IA</h3>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Contenus générés', value: totalGenerated },
            { label: 'Favoris', value: favorites },
            { label: 'Score viral moyen', value: `${avgVirality}/5` },
          ].map((item, i) => (
            <div key={i} className="text-center">
              <div className="text-2xl font-bold text-dark-800 dark:text-white">{item.value}</div>
              <div className="text-xs text-dark-500 dark:text-dark-400 mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
