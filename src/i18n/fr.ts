import type { Dictionary } from './en';

export const fr: Dictionary = {
  meta: {
    title: 'Theo Delvas, ingénieur backend senior qui travaille avec des agents',
    description:
      'Portfolio de Theo Delvas, ingénieur backend senior et architecte .NET : systèmes orientés événements sur Azure et une façon rigoureuse de travailler avec des agents IA.',
  },
  a11y: {
    skip: 'Aller au contenu',
    language: 'Langue',
    nav: 'Principale',
  },
  nav: {
    role: 'Ingénieur backend senior, architecte',
    agents: 'Agents',
    experience: 'Expérience',
    contact: 'Contact',
  },
  hero: {
    lines: ['Ingénieur', 'Backend', 'Senior'],
    left: ['Albacete, Espagne', 'Je travaille en espagnol, français et anglais'],
    right: ['Aujourd’hui chez Wizeline, pour ClearBank', 'Avant chez TMC, pour Gestamp'],
    lead: 'Cette chose jaune est un message. Faites défiler et suivez-le, d’un serveur Linux en 2021 aux agents que je conçois aujourd’hui.',
    hint: 'Cliquez dessus. Il aime ça.',
  },
  start: {
    lines: ['Tout a commencé', 'sur un serveur', 'Linux'],
    jobs: [
      {
        company: 'Minerva Holding',
        when: 'D’avril 2021 à mars 2022',
        text: 'Des applications métier en C#, ASP.NET Core et Xamarin.Forms sur SQL Server. Je gérais aussi les serveurs Linux derrière, avec Nginx et Apache.',
      },
      {
        company: 'Conquer Crypto',
        when: 'D’octobre 2021 à septembre 2022',
        text: 'Des applications web et des outils internes en React, WordPress et Odoo. Je les ai mis dans des conteneurs Docker pour que chaque environnement se comporte de la même façon.',
      },
    ],
  },
  talk: {
    lines: ['Puis les systèmes', 'se sont parlé'],
    beats: [
      {
        company: 'TMC, pour Gestamp',
        when: 'De février 2023 à mars 2026',
        text: 'Trois ans de services .NET qui se parlent via Kafka, gRPC et REST. Clean Architecture à l’intérieur, tests d’intégration avec Testcontainers tout autour.',
      },
      {
        company: 'Wizeline, pour ClearBank',
        when: 'De mars 2026 à aujourd’hui',
        text: 'Des flux asynchrones sur Azure Service Bus avec le pattern Outbox : un message ne part qu’une fois ses données validées. Avec des tests de charge et une infrastructure en Terraform.',
      },
    ],
    outbox: 'Outbox',
  },
  prompt: {
    lines: ['Un jour, le', 'message devint', 'un prompt'],
    caption: 'Un vrai prompt, tiré des tests que j’ai écrits pour ma propre skill (en anglais, comme l’original).',
    statement:
      'J’ai passé des années à faire en sorte que des services se fient aux messages des autres. Un agent est un service de plus qui les lit : il lui faut donc les mêmes choses, des contrats, des limites et des tests.',
  },
  method: {
    lines: ['Ma méthode', 'avec les agents'],
    text: 'J’utilise Claude Code et opencode CLI. Le modèle compte, mais ce qui l’entoure compte davantage. Voici les six pièces que je place autour, avec des extraits de mes propres dépôts.',
  },
  sheets: {
    rules: {
      word: 'Règles',
      title: 'Dix choses qui ne se discutent pas',
      text: 'Mon modèle d’API commence par un AGENTS.md. Il est court exprès : seulement ce que l’agent ne doit jamais casser. Le détail se trouve dans la skill.',
    },
    skills: {
      word: 'Skills',
      title: 'Les règles non écrites, enfin écrites',
      text: 'J’ai écrit clean-webapi, une skill qui apprend à un agent où va chaque type, comment le nommer et quel test le prouve. Une fonctionnalité, un dossier dans chaque couche.',
    },
    limits: {
      word: 'Limites',
      title: 'Il propose le commit. Je le fais.',
      text: 'Dans ma configuration opencode, l’agent peut lire git, mais pas faire add, commit ni push. Les fichiers de CI sont eux aussi interdits.',
    },
    review: {
      word: 'Revue',
      title: 'Un second agent qui ne peut rien toucher',
      text: 'Le relecteur compare le changement à une liste de contrôle et cite le fichier et la ligne. Il n’a le droit ni de modifier ni d’exécuter : il ne peut que montrer du doigt.',
    },
    gates: {
      word: 'Contrôles',
      title: 'Terminé veut dire que tout est au vert',
      text: 'Une commande, /verify, les passe tous et rapporte ce qui s’est vraiment passé. L’agent ne peut pas valider une commande qui n’a pas été exécutée et terminée en 0.',
      note: 'Résultats enregistrés le 3 novembre 2026.',
      results: ['0 alerte', '0 alerte', '324 réussis', 'Réussi', '98,1 % des lignes'],
    },
    evals: {
      word: 'Evals',
      title: 'Je teste la skill comme je teste du code',
      text: 'Six prompts, soixante attentes, chacun lancé à la main dans une session neuve. Quand l’un échoue, je corrige la skill, jamais l’attente.',
      items: [
        'Ajouter une fonctionnalité',
        'Prouver qu’un doublon renvoie 409',
        'Ajouter une colonne',
        'Ajouter un rôle',
        'Relire un arbre cassé',
        'Retirer l’exemple',
      ],
      unit: 'attentes',
    },
  },
  discipline: {
    lines: ['Nouveaux outils,', 'même rigueur'],
    service: 'Pour un service',
    agent: 'Pour un agent',
    rows: [
      ['Contrat d’API', 'Skill'],
      ['Politique d’accès', 'Permissions'],
      ['Revue de code', 'Sous-agent en lecture seule'],
      ['Pipeline CI', '/verify'],
      ['Tests d’intégration', 'Evals'],
    ],
    closing: 'Je me suis adapté aux nouveaux outils en emportant mes habitudes d’ingénieur.',
  },
  experience: {
    lines: ['Expérience'],
    role: { backend: 'Ingénieur logiciel backend', developer: 'Développeur logiciel' },
    jobs: {
      clearbank: {
        when: 'De mars 2026 à aujourd’hui',
        points: [
          'Services ASP.NET Core fondés sur Clean Architecture, CQRS et SOLID.',
          'Flux asynchrones avec le pattern Outbox, validés par des tests de charge.',
          'Composants hérités refactorisés et couverture élargie avec xUnit et Testcontainers.',
          'Infrastructure en Terraform et livraison avec Azure DevOps.',
        ],
      },
      gestamp: {
        when: 'De février 2023 à mars 2026',
        points: [
          'Services backend, API REST et endpoints gRPC en .NET 6 à 9.',
          'Intégrations orientées événements avec Apache Kafka et refactorisation de code hérité.',
          'Pipelines Azure DevOps et ressources sur Azure VMs et Key Vault.',
          'Flux d’intégration complexes couverts avec xUnit et Testcontainers.',
        ],
      },
      conquer: {
        when: 'D’octobre 2021 à septembre 2022',
        points: [
          'Applications web et logiciels internes en React, WordPress et Odoo.',
          'Serveurs Linux configurés et maintenus avec Nginx et Apache.',
          'Applications et environnements de développement conteneurisés avec Docker Compose.',
        ],
      },
      minerva: {
        when: 'D’avril 2021 à mars 2022',
        points: [
          'Applications métier et web en C#, ASP.NET Core, Xamarin.Forms et DevExtreme.',
          'Serveurs Linux et hébergement web avec Nginx, Apache et LAMP.',
          'Logiciels avec base de données sur SQL Server.',
        ],
      },
    },
    toolbox: 'Outils',
    groups: {
      agents: 'Agents',
      backend: 'Backend',
      messaging: 'Messagerie',
      cloud: 'Cloud et livraison',
      data: 'Données',
      testing: 'Tests',
      education: 'Formation',
      languages: 'Langues',
    },
    agentTools: [
      'Claude Code',
      'opencode CLI',
      'Skills pour agents',
      'Sous-agents',
      'Serveurs MCP',
      'Permissions',
      'Evals',
    ],
    loadTesting: 'Tests de charge',
    education: [
      'Diplôme supérieur en développement d’applications multiplateformes (DAM), IES Leonardo Da Vinci, 2018 à 2020',
    ],
    languages: ['Espagnol, langue maternelle', 'Français, langue maternelle', 'Anglais, professionnel'],
  },
  contact: {
    lines: ['Envoyez-moi', 'un message'],
    text: 'Si votre équipe cherche comment construire avec des agents, parlons-en.',
    poke: 'Toucher le message',
    replies: [
      'Livré. Sans nouvelle tentative.',
      'Exactement une fois, promis.',
      'J’ai essayé de push sur main. Refusé.',
      'Espagnol, français ou anglais. À vous de choisir.',
      'La boîte mail de Theo est à un clic.',
    ],
    email: 'E-mail',
  },
};
