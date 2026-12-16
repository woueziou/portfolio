// Contenu de la feuille de route IA 2027 affichée sur /roadmap.
// La progression (tâches cochées, lignes de budget retenues) est stockée dans
// la table Supabase `roadmap_progress` et éditée depuis /admin/roadmap.
// Garder les `id` stables : ils servent de clé en base.

export type TaskKind = 'formation' | 'certification' | 'projet' | 'visibilite'

export interface RoadmapTask {
  id: string
  kind: TaskKind
  text: string
  url?: string
}

export interface RoadmapMonth {
  /** YYYY-MM */
  key: string
  label: string
  goal: string
  tasks: RoadmapTask[]
}

export interface RoadmapItem {
  title: string
  when: string
  description: string
}

export interface BudgetLine {
  id: string
  label: string
  when: string
  priority: 'Essentiel' | 'Recommandé' | 'Optionnel'
  usd: number
  /** Inclus par défaut tant que rien n'est enregistré en base. */
  includedByDefault: boolean
  note?: string
}

export const TASK_KIND_LABEL: Record<TaskKind, string> = {
  formation: 'Formation',
  certification: 'Certification',
  projet: 'Projet',
  visibilite: 'Visibilité',
}

/** Taux indicatif, avril 2026. */
export const XOF_PER_USD = 561

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`

export const ROADMAP_MONTHS: RoadmapMonth[] = [
  {
    key: '2026-12',
    label: 'Déc. 2026',
    goal: 'Comprendre les idées simplement, avec des vidéos de vulgarisation, du plus facile au plus technique.',
    tasks: [
      {
        id: 'd1',
        kind: 'formation',
        text: 'Vulgarisation (8 min, en anglais, sous-titres possibles) : 3Blue1Brown, « Large Language Models explained briefly ». Un LLM prédit le mot suivant ; tout le reste découle de là.',
        url: 'https://3blue1brown.com/lessons/mini-llm',
      },
      {
        id: 'd2',
        kind: 'formation',
        text: 'Vulgarisation en français (27 min) : Science Étonnante, « Ce qui se cache derrière le fonctionnement de ChatGPT ».',
        url: yt('Science Étonnante Ce qui se cache derrière le fonctionnement de ChatGPT'),
      },
      {
        id: 'd3',
        kind: 'formation',
        text: 'Vulgarisation en français (2 min chacune) : la série « L’IA expliquée simplement » : agents IA, MCP, hallucinations, RAG, tokens.',
        url: 'https://ayinedjimi-consultants.fr/videos/les-agents-ia-c-est-quoi-quand-l-ia-passe-a-l-action-explique-simpleme-5',
      },
      {
        id: 'd4',
        kind: 'formation',
        text: 'Vulgarisation en français (40 min) : Science Étonnante, les quatre étapes pour entraîner un LLM.',
        url: yt('Science Étonnante étapes pour entraîner un LLM'),
      },
      {
        id: 'd5',
        kind: 'formation',
        text: 'Vulgarisation en français : Renaud Dékode fait le point sur l’AI Act en 2026 (ce qui s’applique déjà, ce qui est reporté).',
        url: 'https://podcast.ausha.co/renauddekode/il-decrypte-l-ia-depuis-l-asie-ce-qu-on-ne-voit-pas-de-france',
      },
      {
        id: 'd6',
        kind: 'formation',
        text: 'Un cran plus loin (15 min, anglais) : Barry Zhang (Anthropic), « How We Build Effective Agents ». Quand un agent est utile, et quand un simple workflow suffit.',
        url: 'https://youtu.be/D7_ipDqhtwk',
      },
      {
        id: 'd7',
        kind: 'formation',
        text: 'Pour finir le mois (1 h 46, anglais) : Hamel Husain et Shreya Shankar, « Why AI evals are the hottest new skill ». La vidéo la plus importante : regarde-la en deux fois, avec des notes.',
        url: 'https://youtu.be/BsWxPI9UM4c',
      },
      {
        id: 'd8',
        kind: 'visibilite',
        text: 'S’inscrire : série gratuite de 17 e-mails sur les evals, compte Anthropic Academy, et prochaine cohorte BlueDot.',
        url: 'https://ai.hamel.dev/eval-course',
      },
      {
        id: 'd9',
        kind: 'projet',
        text: 'Écrire une page de notes « ce que j’ai compris, avec mes mots » et créer le dépôt GitHub vide du projet 1.',
      },
    ],
  },
  {
    key: '2027-01',
    label: 'Janv. 2027',
    goal: 'Maîtriser l’API Claude et MCP, découvrir les evals.',
    tasks: [
      {
        id: 'j1',
        kind: 'certification',
        text: 'Anthropic Academy : « Claude with the Anthropic API » (environ 8 h), certificat gratuit.',
        url: 'https://anthropic.skilljar.com',
      },
      {
        id: 'j2',
        kind: 'certification',
        text: 'Anthropic Academy : introduction à MCP, certificat gratuit.',
        url: 'https://anthropic.skilljar.com',
      },
      {
        id: 'j3',
        kind: 'formation',
        text: 'Lire la série d’e-mails et la FAQ sur les evals de Hamel et Shreya.',
        url: 'https://hamel.dev/blog/posts/evals-faq/',
      },
      {
        id: 'j4',
        kind: 'formation',
        text: 'DeepLearning.AI : « Evaluating AI Agents » (gratuit, environ 2 h 30).',
        url: 'https://deeplearning.ai/short-courses/evaluating-ai-agents',
      },
      {
        id: 'j5',
        kind: 'projet',
        text: 'Projet 1 : construire l’agent de base en TypeScript (Claude Agent SDK ou Vercel AI SDK).',
      },
      {
        id: 'j6',
        kind: 'visibilite',
        text: 'Candidater au cours BlueDot « Frontier AI Governance ».',
        url: 'https://bluedot.org/courses/governance',
      },
    ],
  },
  {
    key: '2027-02',
    label: 'Févr. 2027',
    goal: 'Construire les premières evals sur un vrai agent.',
    tasks: [
      {
        id: 'f1',
        kind: 'formation',
        text: 'Livre « Evals for AI Engineers » (Shankar et Husain) : chapitres 1 à 4, dont l’analyse d’erreurs.',
      },
      { id: 'f2', kind: 'projet', text: 'Projet 1 : écrire 50 cas de test et un LLM juge.' },
      { id: 'f3', kind: 'projet', text: 'Projet 1 : ajouter les traces avec Langfuse.' },
      {
        id: 'f4',
        kind: 'formation',
        text: 'Cours BlueDot (si la candidature est acceptée) : environ 40 h sur six modules.',
      },
      {
        id: 'f5',
        kind: 'visibilite',
        text: 'Premier post LinkedIn : « Ce que j’ai appris en évaluant mon propre agent ».',
      },
    ],
  },
  {
    key: '2027-03',
    label: 'Mars 2027',
    goal: 'Décrocher le premier certificat evals et terminer le projet 1.',
    tasks: [
      {
        id: 'm1',
        kind: 'certification',
        text: 'DeepLearning.AI Pro (un mois) : « Evaluating and Improving Agentic Applications » et son certificat.',
        url: 'https://www.deeplearning.ai/courses/evaluating-and-improving-agentic-applications',
      },
      {
        id: 'm2',
        kind: 'projet',
        text: 'Projet 1 : bloquer la CI si le score baisse, puis rédiger un rapport chiffré (avant / après).',
      },
      { id: 'm3', kind: 'visibilite', text: 'Publier le projet 1 sur GitHub et sur ce site.' },
    ],
  },
  {
    key: '2027-04',
    label: 'Avr. 2027',
    goal: 'Passer du côté sécurité : apprendre à attaquer un agent.',
    tasks: [
      { id: 'a1', kind: 'formation', text: 'Finir le livre « Evals for AI Engineers ».' },
      {
        id: 'a2',
        kind: 'formation',
        text: 'Udemy : « Hacking AI Agents: Hands-On LLM Red Teaming » (garak, PyRIT, promptfoo, CI).',
        url: 'https://www.udemy.com/course/hacking-ai-agents-hands-on-llm-red-teaming/',
      },
      {
        id: 'a3',
        kind: 'visibilite',
        text: 'Mettre à jour le titre LinkedIn : ingénieur IA, evals et fiabilité.',
      },
    ],
  },
  {
    key: '2027-05',
    label: 'Mai 2027',
    goal: 'Red teaming de mon propre agent.',
    tasks: [
      {
        id: 'y1',
        kind: 'projet',
        text: 'Projet 2 : attaquer l’agent du projet 1 et corriger les failles.',
      },
      {
        id: 'y2',
        kind: 'projet',
        text: 'Projet 2 : rapport aligné sur OWASP LLM, MITRE ATLAS et NIST AI RMF.',
      },
      {
        id: 'y3',
        kind: 'formation',
        text: 'Préparer l’AIRTP+ avec les ressources gratuites de Learn Prompting.',
        url: 'https://learnprompting.org/certificates/ai-red-teaming-professional-certification',
      },
      {
        id: 'y4',
        kind: 'visibilite',
        text: 'Post LinkedIn : « J’ai cassé mon propre agent, voici comment ».',
      },
    ],
  },
  {
    key: '2027-06',
    label: 'Juin 2027',
    goal: 'Première certification pratique en sécurité IA.',
    tasks: [
      {
        id: 'u1',
        kind: 'certification',
        text: 'Examen AIRTP+ : pratique, 24 h en ligne (299 $).',
        url: 'https://learnprompting.org/certificates/ai-red-teaming-professional-certification',
      },
      { id: 'u2', kind: 'visibilite', text: 'Publier le projet 2 et son rapport.' },
    ],
  },
  {
    key: '2027-07',
    label: 'Juil. 2027',
    goal: 'Entrer dans la conformité avec un projet accompagné.',
    tasks: [
      {
        id: 'l1',
        kind: 'projet',
        text: 'BlueDot « Technical AI Safety Project Sprint » (gratuit, point hebdomadaire) : y présenter le projet 3.',
        url: 'https://bluedot.org/courses/technical-ai-safety-project',
      },
      {
        id: 'l2',
        kind: 'formation',
        text: 'Lire les exigences de l’AI Act pour les systèmes à haut risque (articles 9 à 15).',
      },
      {
        id: 'l3',
        kind: 'projet',
        text: 'Projet 3 : démarrer un kit TypeScript « prêt pour l’AI Act ».',
      },
    ],
  },
  {
    key: '2027-08',
    label: 'Août 2027',
    goal: 'Transformer la loi en code, et commencer à prospecter.',
    tasks: [
      {
        id: 'o1',
        kind: 'projet',
        text: 'Projet 3 : journalisation, supervision humaine, documentation technique générée automatiquement.',
      },
      {
        id: 'o2',
        kind: 'visibilite',
        text: 'Prospection LinkedIn : 5 messages par semaine à des CTO de SaaS européens.',
      },
    ],
  },
  {
    key: '2027-09',
    label: 'Sept. 2027',
    goal: 'Montrer le kit, ouvrir la révision AIGP.',
    tasks: [
      {
        id: 's1',
        kind: 'visibilite',
        text: 'Publier le projet 3 et une étude de cas sur ce site.',
      },
      {
        id: 's2',
        kind: 'formation',
        text: 'Commencer la révision AIGP (Body of Knowledge 2.1).',
        url: 'https://iapp.org/certify/aigp/',
      },
      {
        id: 's3',
        kind: 'certification',
        text: 'En option : certification Claude Developer (125 $), seulement si elle est accessible via une entreprise partenaire d’Anthropic.',
      },
    ],
  },
  {
    key: '2027-10',
    label: 'Oct. 2027',
    goal: 'Réviser et décrocher une première mission.',
    tasks: [
      { id: 'r1', kind: 'formation', text: 'AIGP : examens blancs et points faibles.' },
      {
        id: 'r2',
        kind: 'projet',
        text: 'Projet 4 : premier audit evals et conformité pour une entreprise, même à prix réduit.',
      },
    ],
  },
  {
    key: '2027-11',
    label: 'Nov. 2027',
    goal: 'La certification de gouvernance, juste avant l’échéance de l’AI Act.',
    tasks: [
      {
        id: 'n1',
        kind: 'certification',
        text: 'Examen AIGP, en ligne avec OnVUE (799 $ pour un non-membre).',
        url: 'https://iapp.org/certify/aigp/',
      },
      { id: 'n2', kind: 'visibilite', text: 'Publier l’étude de cas du projet 4.' },
    ],
  },
  {
    key: '2027-12',
    label: 'Déc. 2027',
    goal: 'Le 2 décembre, les obligations sur les systèmes à haut risque entrent en application.',
    tasks: [
      {
        id: 'e1',
        kind: 'visibilite',
        text: 'Bilan de l’année, mise à jour du CV, du portfolio et de LinkedIn.',
      },
      {
        id: 'e2',
        kind: 'formation',
        text: 'Décider de passer l’ISO 42001 Lead Implementer en 2028, selon les missions.',
      },
    ],
  },
]

export const ROADMAP_CERTIFICATIONS: RoadmapItem[] = [
  {
    title: 'Certificats Anthropic Academy',
    when: 'Janvier 2027 · gratuit',
    description: 'API Claude et MCP : la maîtrise de l’outil utilisé au quotidien.',
  },
  {
    title: 'Certificat BlueDot',
    when: 'Février 2027 · gratuit',
    description:
      'Gouvernance de l’IA, avec des discussions animées par des professionnels du domaine.',
  },
  {
    title: 'Certificat DeepLearning.AI',
    when: 'Mars 2027 · 30 $ pour un mois de Pro',
    description: '« Evaluating and Improving Agentic Applications », le cœur du métier.',
  },
  {
    title: 'AIRTP+ (Learn Prompting)',
    when: 'Juin 2027 · 299 $',
    description:
      'Examen pratique de 24 h en red teaming : casser de vrais systèmes, pas répondre à un QCM.',
  },
  {
    title: 'AIGP (IAPP)',
    when: 'Novembre 2027 · 799 $',
    description: 'La référence en gouvernance de l’IA. Aucun diplôme requis, examen en ligne.',
  },
  {
    title: 'ISO/IEC 42001 Lead Implementer',
    when: '2028 · environ 2 800 €',
    description: 'À passer avec des missions réelles, car le titre complet exige de l’expérience.',
  },
]

export const ROADMAP_PROJECTS: RoadmapItem[] = [
  {
    title: '1. Agent évalué',
    when: 'Janvier à mars',
    description:
      'Un agent TypeScript avec 50 cas de test, un LLM juge, des traces Langfuse et une CI qui bloque si la qualité baisse.',
  },
  {
    title: '2. Rapport de red teaming',
    when: 'Mai et juin',
    description:
      'Attaquer mon propre agent, le corriger, et documenter selon OWASP, MITRE ATLAS et NIST.',
  },
  {
    title: '3. Kit « prêt pour l’AI Act »',
    when: 'Juillet à septembre',
    description:
      'Une bibliothèque TypeScript open source : journalisation, supervision humaine, documentation technique.',
  },
  {
    title: '4. Étude de cas client',
    when: 'Octobre et novembre',
    description: 'Un premier audit réel, la preuve qui convainc les prospects.',
  },
]

export const ROADMAP_BUDGET: BudgetLine[] = [
  {
    id: 'b1',
    label: 'Livre « Evals for AI Engineers » (O’Reilly)',
    when: 'Févr.',
    priority: 'Essentiel',
    usd: 60,
    includedByDefault: true,
    note: 'estimation',
  },
  {
    id: 'b2',
    label: 'DeepLearning.AI Pro, un mois',
    when: 'Mars',
    priority: 'Essentiel',
    usd: 30,
    includedByDefault: true,
  },
  {
    id: 'b3',
    label: 'Cours Udemy de red teaming',
    when: 'Avr.',
    priority: 'Essentiel',
    usd: 20,
    includedByDefault: true,
    note: 'estimation, en promo',
  },
  {
    id: 'b4',
    label: 'Examen AIRTP+',
    when: 'Juin',
    priority: 'Essentiel',
    usd: 299,
    includedByDefault: true,
  },
  {
    id: 'b5',
    label: 'API Claude et outils pour les projets (environ 15 $ par mois)',
    when: 'Toute l’année',
    priority: 'Essentiel',
    usd: 180,
    includedByDefault: true,
    note: 'estimation',
  },
  {
    id: 'b6',
    label: 'Examen AIGP (non-membre)',
    when: 'Nov.',
    priority: 'Recommandé',
    usd: 799,
    includedByDefault: true,
  },
  {
    id: 'b7',
    label: 'Examen blanc officiel AIGP',
    when: 'Oct.',
    priority: 'Optionnel',
    usd: 60,
    includedByDefault: false,
  },
  {
    id: 'b8',
    label: 'Un deuxième mois de DeepLearning.AI Pro',
    when: 'Au choix',
    priority: 'Optionnel',
    usd: 30,
    includedByDefault: false,
  },
  {
    id: 'b9',
    label: 'Certification Claude Developer (si éligible)',
    when: 'Sept.',
    priority: 'Optionnel',
    usd: 125,
    includedByDefault: false,
  },
]
