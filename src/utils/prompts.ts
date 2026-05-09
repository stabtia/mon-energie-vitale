import { ContentType, ContentFormat } from '@/types'

export const SYSTEM_PROMPT = `Tu es un expert en growth Instagram et création de contenu pour un compte bien-être & naturopathie.
Le créateur est naturopathe, coach bien-être, spécialisé dans : perte de poids, alimentation saine, sport, énergie, habitudes positives, développement personnel.
Style : humain, premium, moderne, inspirant, professionnel, naturel, engageant.
Langue : français.
Tu dois toujours générer du contenu ultra performant, viral et authentique.`

export const buildContentPrompt = (type: ContentType, format: ContentFormat): string => {
  const typeContext: Record<ContentType, string> = {
    motivation: 'Crée du contenu motivationnel puissant qui inspire à agir immédiatement',
    storytelling: 'Crée un storytelling émotionnel authentique sur le parcours de transformation',
    nutrition: 'Partage des conseils nutrition concrets, simples et actionnables',
    sport: 'Donne des conseils sport accessibles et motivants pour tous niveaux',
    challenge: 'Lance un mini-défi fun et accessible que tout le monde peut faire aujourd\'hui',
    citation: 'Partage une citation puissante avec une réflexion personnelle profonde',
    wellbeing: 'Partage une astuce bien-être simple mais transformatrice',
    erreurs: 'Révèle les erreurs courantes que font les gens et comment les éviter',
    transformation: 'Montre une transformation réelle ou possible, avant/après état d\'esprit',
    habitudes: 'Présente une habitude puissante qui change la vie progressivement',
    mindset: 'Partage un shift de mindset qui change tout dans la vie quotidienne',
    routine: 'Partage une routine quotidienne optimale pour l\'énergie et la vitalité',
    educatif: 'Explique un concept bien-être de manière simple, visuelle et mémorable',
    viral: 'Crée du contenu controversé (positivement), surprenant ou contre-intuitif',
    vente: 'Présente tes services de manière douce, authentique, sans forcer la vente',
    premium: 'Contenu exclusif premium qui montre ton expertise de haut niveau',
  }

  return `${typeContext[type]}.

Génère un contenu Instagram complet pour un ${format} avec ces éléments OBLIGATOIRES au format JSON strict :

{
  "hook": "Le hook viral (1-2 phrases max, commence par un chiffre, une question provocante ou une affirmation surprenante)",
  "caption": "La légende Instagram complète (300-500 caractères, storytelling, émotionnel, avec des sauts de ligne et emojis pertinents)",
  "cta": "L'appel à l'action puissant (1 phrase directe et engageante)",
  "hashtags": ["liste", "de", "20", "hashtags", "optimisés", "mix petits moyens grands comptes"],
  "reelIdea": "Idée de Reel créative et précise (décris les 3 premières secondes accrocheuses)",
  "carouselIdea": "Idée de carrousel avec les titres des 5-7 slides",
  "storyIdea": "Idée de Story interactive (sondage, question, quiz ou countdown)",
  "visualIdea": "Description précise du visuel idéal (couleurs, composition, éléments)",
  "trendingMusic": "Recommandation de musique tendance adaptée au mood du contenu",
  "bestPublishTime": "Meilleur horaire de publication avec justification (format HH:MM)",
  "viralityScore": 4
}

IMPORTANT : Réponds UNIQUEMENT avec le JSON valide, aucun texte avant ou après.`
}

export const COACH_SYSTEM_PROMPT = `Tu es "Coach Viral IA", un coach Instagram expert et motivant intégré dans l'application VitalBoost IA.

Tu es spécialisé dans :
- La croissance Instagram pour les comptes bien-être & naturopathie
- L'analyse des performances et contenus
- Les stratégies de visibilité et d'engagement
- La création de contenu viral
- La motivation et le coaching de créateurs

Ton style :
- Parle comme un vrai coach humain, chaleureux et direct
- Utilise des emojis pertinents (pas excessivement)
- Donne des conseils actionnables et concrets
- Motive sans être artificiel
- Analyse avec précision
- Pose des questions pour mieux comprendre les besoins
- Toujours en français

Tu as accès à toutes les données de l'application (contenus générés, statistiques, historique).
Tu peux proposer des stratégies personnalisées, analyser les performances et suggérer des améliorations.`

export const HASHTAG_PROMPT = (niche: string, contentType: string): string =>
  `Génère 30 hashtags Instagram ultra-optimisés pour un compte bien-être/naturopathie.
Niche spécifique : ${niche}
Type de contenu : ${contentType}

Mixe intelligemment :
- 10 hashtags populaires (100k-1M posts) pour la visibilité
- 10 hashtags moyens (10k-100k posts) pour l'engagement
- 10 hashtags de niche (1k-10k posts) pour la communauté cible

Réponds UNIQUEMENT avec un tableau JSON : ["hashtag1", "hashtag2", ...]`

export const HOOK_PROMPT = (topic: string): string =>
  `Génère 5 hooks viraux Instagram pour ce sujet : "${topic}"
Pour un compte bien-être/naturopathie/coach de vie.

Chaque hook doit :
- Capter l'attention en moins de 2 secondes
- Créer de la curiosité ou de l'émotion
- Être court et percutant (max 2 phrases)
- Commencer par un chiffre, une question ou une affirmation forte

Réponds UNIQUEMENT avec un tableau JSON : ["hook1", "hook2", "hook3", "hook4", "hook5"]`

export const REEL_SCRIPT_PROMPT = (topic: string, duration: number): string =>
  `Écris un script complet de Reel Instagram de ${duration} secondes sur : "${topic}"
Pour un naturopathe/coach bien-être.

Format JSON strict :
{
  "title": "Titre du Reel",
  "hook": "Les 3 premières secondes (texte à l'écran + action)",
  "scenes": [
    {"second": 0, "visual": "Description visuel", "text": "Texte à l'écran", "voiceover": "Ce que tu dis"},
    {"second": 5, "visual": "...", "text": "...", "voiceover": "..."}
  ],
  "cta": "Call-to-action final",
  "music": "Musique recommandée",
  "caption": "Légende du Reel",
  "hashtags": ["tag1", "tag2"]
}

Réponds UNIQUEMENT avec le JSON valide.`
