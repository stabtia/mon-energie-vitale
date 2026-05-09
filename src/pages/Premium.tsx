import { motion } from 'framer-motion'
import { Crown, Check, Sparkles, Zap, Film, BarChart3, Globe, Calendar, Brain, Flame } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

const features = [
  { icon: <Sparkles size={18} />, label: 'Génération illimitée', desc: 'Créez autant de contenus que vous voulez, sans restriction' },
  { icon: <Brain size={18} />, label: 'IA avancée GPT-4o', desc: 'Accès aux modèles les plus performants pour des contenus ultra viraux' },
  { icon: <Film size={18} />, label: 'Scripts Reels complets', desc: 'Scène par scène, avec timing et voix off' },
  { icon: <BarChart3 size={18} />, label: 'Analyse concurrence', desc: 'Décryptez la stratégie de vos concurrents et trouvez vos avantages' },
  { icon: <Globe size={18} />, label: 'Multi-plateformes', desc: 'Adaptez automatiquement vos contenus pour TikTok, LinkedIn, Facebook' },
  { icon: <Calendar size={18} />, label: 'Calendrier automatique', desc: 'Planning éditorial sur 30 jours généré automatiquement' },
  { icon: <Zap size={18} />, label: 'Idées virales avancées', desc: 'Tendances Instagram en temps réel + suggestions personnalisées' },
  { icon: <Flame size={18} />, label: 'Stratégie complète', desc: 'Plan de croissance personnalisé sur 90 jours avec le Coach IA' },
]

const plans = [
  {
    name: 'Starter',
    price: 'Gratuit',
    period: '',
    description: 'Pour commencer à créer',
    features: [
      '10 générations / mois',
      'Tous les types de contenus',
      'Coach IA (basique)',
      'Tableau de bord',
      'Calendrier éditorial',
    ],
    cta: 'Plan actuel',
    current: true,
    gradient: false,
  },
  {
    name: 'Premium',
    price: '29€',
    period: '/ mois',
    description: 'Pour les créateurs sérieux',
    features: [
      'Génération illimitée',
      'IA avancée (GPT-4o)',
      'Scripts Reels complets',
      'Analyse concurrence',
      'Multi-plateformes',
      'Calendrier 30 jours auto',
      'Stratégie 90 jours',
      'Support prioritaire',
    ],
    cta: 'Commencer Premium',
    current: false,
    gradient: true,
    popular: true,
  },
  {
    name: 'Business',
    price: '79€',
    period: '/ mois',
    description: 'Pour les agences & équipes',
    features: [
      'Tout Premium',
      '5 comptes Instagram',
      'Dashboard multi-comptes',
      'API accès',
      'Rapports hebdomadaires',
      'Account manager dédié',
      'Formation personnalisée',
    ],
    cta: 'Nous contacter',
    current: false,
    gradient: false,
  },
]

export const Premium = () => {
  const { isPremium, setPremium } = useAppStore()

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-2xl mx-auto py-4"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-terra-50 dark:bg-terra-900/20 text-terra-600 dark:text-terra-400 rounded-full text-sm font-medium mb-4">
          <Crown size={16} />
          Mode Premium
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-dark-800 dark:text-white mb-4">
          Passez au niveau supérieur avec{' '}
          <span className="text-olive-600 dark:text-olive-400">VitalBoost IA Premium</span>
        </h1>
        <p className="text-dark-500 dark:text-dark-400 text-lg">
          Tout ce dont vous avez besoin pour dominer Instagram dans votre niche bien-être.
        </p>
      </motion.div>

      {/* Features Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 rounded-2xl p-4 hover:border-olive-300 dark:hover:border-olive-700 hover:shadow-card-hover transition-all"
          >
            <div className="w-9 h-9 bg-olive-100 dark:bg-olive-900/30 text-olive-600 dark:text-olive-400 rounded-xl flex items-center justify-center mb-3">
              {feature.icon}
            </div>
            <h4 className="font-semibold text-dark-800 dark:text-white text-sm mb-1">{feature.label}</h4>
            <p className="text-xs text-dark-500 dark:text-dark-400 leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Pricing */}
      <div>
        <h2 className="text-xl font-bold text-dark-800 dark:text-white text-center mb-6">
          Choisissez votre plan
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`relative rounded-2xl overflow-hidden ${
                plan.gradient
                  ? 'bg-gradient-olive text-white shadow-olive'
                  : 'bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700'
              }`}
            >
              {plan.popular && (
                <div className="absolute top-4 right-4">
                  <Badge variant="terra">🔥 Populaire</Badge>
                </div>
              )}

              <div className="p-6">
                <h3 className={`font-bold text-lg mb-1 ${plan.gradient ? 'text-white' : 'text-dark-800 dark:text-white'}`}>
                  {plan.name}
                </h3>
                <p className={`text-sm mb-4 ${plan.gradient ? 'text-olive-100' : 'text-dark-500 dark:text-dark-400'}`}>
                  {plan.description}
                </p>

                <div className="flex items-baseline gap-1 mb-6">
                  <span className={`text-4xl font-bold ${plan.gradient ? 'text-white' : 'text-dark-800 dark:text-white'}`}>
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className={`text-sm ${plan.gradient ? 'text-olive-100' : 'text-dark-500'}`}>
                      {plan.period}
                    </span>
                  )}
                </div>

                <div className="space-y-2.5 mb-6">
                  {plan.features.map((feature, fi) => (
                    <div key={fi} className="flex items-center gap-2.5">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${
                        plan.gradient ? 'bg-white/20' : 'bg-olive-100 dark:bg-olive-900/30'
                      }`}>
                        <Check size={10} className={plan.gradient ? 'text-white' : 'text-olive-600 dark:text-olive-400'} />
                      </div>
                      <span className={`text-sm ${plan.gradient ? 'text-olive-50' : 'text-dark-600 dark:text-dark-300'}`}>
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                {plan.current ? (
                  <div className={`text-center py-2.5 rounded-xl text-sm font-medium ${
                    plan.gradient ? 'bg-white/20 text-white' : 'bg-beige-100 dark:bg-dark-700 text-dark-500 dark:text-dark-400'
                  }`}>
                    Plan actuel
                  </div>
                ) : plan.name === 'Premium' ? (
                  <button
                    onClick={() => setPremium(true)}
                    className="w-full py-2.5 bg-white text-olive-700 font-semibold rounded-xl hover:bg-beige-50 transition-colors text-sm"
                  >
                    {plan.cta}
                  </button>
                ) : (
                  <Button variant="secondary" className="w-full">
                    {plan.cta}
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Dev Mode Toggle */}
      <Card className="!p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-dark-700 dark:text-dark-200 text-sm">Mode démo Premium</p>
            <p className="text-xs text-dark-400 dark:text-dark-500">Tester les fonctionnalités sans paiement</p>
          </div>
          <button
            onClick={() => setPremium(!isPremium)}
            className={`relative w-11 h-6 rounded-full transition-colors ${isPremium ? 'bg-olive-600' : 'bg-beige-300 dark:bg-dark-600'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isPremium ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>
      </Card>

      {/* FAQ */}
      <div className="max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-dark-800 dark:text-white text-center mb-6">Questions fréquentes</h2>
        {[
          {
            q: 'Puis-je annuler à tout moment ?',
            a: 'Oui, vous pouvez annuler votre abonnement à tout moment depuis votre profil. Aucun engagement.'
          },
          {
            q: 'Quelle est la différence avec le plan gratuit ?',
            a: 'Le plan gratuit est limité à 10 générations par mois. Le plan Premium offre une génération illimitée + des fonctionnalités avancées.'
          },
          {
            q: 'Faut-il ma propre clé OpenAI ?',
            a: 'Non, en Premium, nous gérons l\'infrastructure IA pour vous. Pour le plan gratuit, votre propre clé OpenAI est requise.'
          },
        ].map((faq, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.1 }}
            className="mb-4 bg-white dark:bg-dark-800 border border-beige-200 dark:border-dark-700 rounded-2xl p-5"
          >
            <h4 className="font-semibold text-dark-800 dark:text-white mb-2 text-sm">{faq.q}</h4>
            <p className="text-sm text-dark-500 dark:text-dark-400 leading-relaxed">{faq.a}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
