import { SITE_MEDIA } from '../config/site';
import type { ArticleRecord, FaqItem, ServiceRecord } from '../types';

export const SERVICES_DATA: ServiceRecord[] = [
  {
    id: 'achat',
    slug: 'achat-immobilier',
    index: '01',
    title: 'Achat immobilier',
    shortDescription:
      'Accompagnement dans la recherche de propriétés, l’analyse des caractéristiques, l’organisation des visites et les démarches d’acquisition.',
    description:
      'Nous aidons les particuliers, entreprises et membres de la diaspora à identifier un bien correspondant à leur cahier des charges réel, à vérifier les éléments disponibles et à avancer sereinement jusqu’à la conclusion.',
    deliverables: [
      'Cadrage précis du projet, du budget et des zones prioritaires',
      'Présélection ciblée et organisation des visites accompagnées',
      'Vérification documentaire initiale avec le concours du juriste',
      'Coordination avec l’étude notariale jusqu’à la remise des clés',
    ],
    benefits: ['Gain de temps sur le terrain', 'Réduction des risques documentaires', 'Suivi transparent'],
    imageUrl: SITE_MEDIA.villaBastos,
  },
  {
    id: 'vente',
    slug: 'vente-immobiliere',
    index: '02',
    title: 'Vente immobilière',
    shortDescription:
      'Accompagnement des propriétaires dans l’estimation, la commercialisation, la recherche d’acquéreurs et la préparation de la transaction.',
    description:
      'Chaque mandat de vente repose sur une présentation soignée, un positionnement prix cohérent avec le marché local et une qualification rigoureuse des acquéreurs potentiels.',
    deliverables: [
      'Analyse du bien et avis de valeur',
      'Préparation du dossier de présentation et des visites',
      'Diffusion multicanale et qualification des acquéreurs',
      'Appui à la négociation et suivi administratif de la vente',
    ],
    benefits: ['Visibilité auprès d’acheteurs sérieux', 'Confidentialité respectée', 'Interlocuteur unique'],
    imageUrl: SITE_MEDIA.penthouseBonapriso,
  },
  {
    id: 'location',
    slug: 'location-immobiliere',
    index: '03',
    title: 'Location immobilière',
    shortDescription:
      'Recherche de logements et locaux professionnels adaptés aux besoins et au budget des clients.',
    description:
      'Appartements, studios, villas, résidences diplomatiques, bureaux ou boutiques : nous sélectionnons des biens à louer vides ou meublés à Yaoundé, Douala et Kribi.',
    deliverables: [
      'Recherche personnalisée résidentielle ou professionnelle',
      'Visites planifiées selon vos disponibilités',
      'Clarté sur les conditions du bail et les charges',
      'Rédaction et suivi des états des lieux d’entrée',
    ],
    benefits: ['Offre diversifiée', 'Conditions contractuelles claires', 'Accompagnement local'],
  },
  {
    id: 'gestion-locative',
    slug: 'gestion-locative',
    index: '04',
    title: 'Gestion locative et gérance',
    shortDescription:
      'Recherche de locataires, encaissement des loyers, suivi des paiements, entretien et suivi administratif complet.',
    description:
      'Pensée pour les propriétaires résidents ou établis à l’étranger, notre gérance protège votre patrimoine et assure un suivi administratif et technique continu.',
    deliverables: [
      'Recherche et sélection de locataires',
      'Suivi des contrats de bail et renouvellements',
      'Encaissement des loyers et suivi des paiements',
      'Coordination de l’entretien et des réparations',
      'Communication régulière avec les propriétaires',
    ],
    benefits: ['Sérénité patrimoniale', 'Traçabilité administrative', 'Réactivité technique'],
    imageUrl: SITE_MEDIA.immeubleAkwa,
  },
  {
    id: 'expertise',
    slug: 'expertise-estimation',
    index: '05',
    title: 'Expertise et estimation immobilière',
    shortDescription:
      'Évaluation des biens et accompagnement des propriétaires dans la compréhension de leur valeur immobilière.',
    description:
      'Avant une mise en vente, un arbitrage patrimonial ou une transmission, une estimation argumentée permet de prendre une décision éclairée.',
    deliverables: [
      'Visite physique et relevé des caractéristiques du bien',
      'Étude de l’environnement immédiat et des atouts du quartier',
      'Restitution d’un avis de valeur structuré',
    ],
    benefits: ['Décision fondée sur le réel', 'Meilleure préparation commerciale'],
  },
  {
    id: 'conseil',
    slug: 'conseil-immobilier',
    index: '06',
    title: 'Conseil immobilier',
    shortDescription:
      'Orientation des particuliers, entreprises et investisseurs dans leurs projets immobiliers.',
    description:
      'Notre équipe pluridisciplinaire vous accompagne sur la stratégie d’implantation, l’acquisition patrimoniale ou l’arbitrage entre location et investissement.',
    deliverables: [
      'Entretien de diagnostic de projet',
      'Analyse comparative des zones et typologies',
      'Orientation vers les démarches techniques et juridiques adaptées',
    ],
    benefits: ['Vision transversale', 'Expérience depuis 2001'],
    imageUrl: SITE_MEDIA.cabinetConseil,
  },
  {
    id: 'lotissement',
    slug: 'lotissement-immatriculation',
    index: '07',
    title: 'Lotissement et immatriculation',
    shortDescription:
      'Accompagnement dans les démarches foncières, le lotissement et les procédures relatives aux titres fonciers.',
    description:
      'Une opération foncière exige méthode et prudence. Nous assistons les propriétaires et porteurs de projets dans la structuration et le suivi administratif de leurs dossiers.',
    deliverables: [
      'Appui à l’analyse des pièces foncières existantes',
      'Coordination avec les professionnels techniques et administratifs',
      'Suivi des procédures d’immatriculation et de lotissement',
    ],
    benefits: ['Encadrement méthodique', 'Clarté des étapes'],
    imageUrl: SITE_MEDIA.terrainKribi,
  },
  {
    id: 'construction',
    slug: 'construction-architecture',
    index: '08',
    title: 'Construction et architecture',
    shortDescription:
      'Conception de plans, dossiers de permis de construire, suivi et contrôle des chantiers.',
    description:
      'Avec l’appui d’un architecte DPLG et d’un ingénieur en génie civil, CODECIS coordonne les étapes clés de vos projets de construction.',
    deliverables: [
      'Conception architecturale et plans d’exécution',
      'Constitution et suivi des dossiers de permis de construire',
      'Suivi et contrôle qualité des chantiers',
      'Coordination des interventions techniques',
    ],
    benefits: ['Maîtrise technique', 'Continuité entre conception et chantier'],
  },
  {
    id: 'renovation',
    slug: 'renovation-refection',
    index: '09',
    title: 'Rénovation et réfection',
    shortDescription:
      'Maçonnerie, électricité, plomberie, peinture, carrelage et aménagement paysager.',
    description:
      'Valoriser un bien ancien ou préparer une mise en location nécessite des interventions coordonnées et propres sur tous les corps d’état.',
    deliverables: [
      'Travaux de maçonnerie et gros œuvre léger',
      'Électricité et plomberie sanitaire',
      'Peinture, carrelage et finitions',
      'Aménagement extérieur et paysager',
    ],
    benefits: ['Équipe coordonnée', 'Suivi d’avancement clair'],
  },
  {
    id: 'decoration',
    slug: 'decoration-interieure',
    index: '10',
    title: 'Décoration intérieure',
    shortDescription:
      'Accompagnement dans la conception et la réalisation des aménagements intérieurs.',
    description:
      'Aménagement de résidences, d’appartements meublés ou de bureaux de direction pour conjuguer fonctionnalité, durabilité et sobriété esthétique.',
    deliverables: [
      'Conseil sur les volumes, palettes et matériaux',
      'Mise en scène fonctionnelle des biens destinés à la location meublée',
      'Coordination de la mise en place',
    ],
    benefits: ['Cohérence visuelle', 'Valorisation locative'],
  },
  {
    id: 'automobile',
    slug: 'location-automobile',
    index: '11',
    title: 'Location automobile',
    shortDescription:
      'Prestation complémentaire de mise à disposition de véhicules de ville, historiquement proposée par CODECIS.',
    description:
      'En complément de ses activités immobilières, CODECIS a historiquement proposé un service de location de véhicules de ville pour faciliter les déplacements et visites de ses clients.',
    deliverables: [
      'Demande de disponibilité selon la ville et les dates',
      'Confirmation des modalités et conditions directement avec l’agence',
    ],
    benefits: ['Pratique lors des séjours et tournées de visites'],
    availabilityNote: 'Disponibilité actuelle à confirmer auprès de l’agence de Yaoundé ou de Douala.',
    imageUrl: SITE_MEDIA.vehiculeExecutif,
  },
];

export const ARTICLES_DATA: ArticleRecord[] = [
  {
    id: 'art-terrain-cameroun',
    slug: 'documents-a-verifier-avant-achat-terrain-cameroun',
    title: 'Les documents à vérifier avant d’acheter un terrain au Cameroun',
    category: 'Droit immobilier',
    excerpt:
      'Repères pratiques sur les vérifications essentielles à effectuer avant tout engagement d’achat foncier (dossier préparatoire à valider par le juriste).',
    content: [
      'L’acquisition d’un terrain constitue un engagement patrimonial majeur qui impose de vérifier rigoureusement la régularité juridique et matérielle du bien avant tout versement.',
      'Il convient notamment de contrôler l’identité du vendeur ou de ses représentants dûment mandatés, l’existence et l’authenticité du titre foncier auprès des services compétents, ainsi que l’absence de charges, litiges ou hypothèques inscrites.',
      'Sur le plan matériel, un constat physique accompagné d’un géomètre permet de vérifier les limites, les bornes et la concordance entre le plan et la parcelle présentée.',
      'Note éditoriale : cet article est une fiche de synthèse préparatoire. Toute décision d’acquisition doit être précédée d’une vérification juridique complète et de l’intervention d’un notaire.',
    ],
    publishedAt: '2026-01-10',
    status: 'a_valider',
    validationNote: 'À valider par le juriste CODECIS avant publication définitive.',
    readTime: '4 min',
    imageUrl: SITE_MEDIA.terrainKribi,
  },
  {
    id: 'art-premier-investissement',
    slug: 'preparer-son-premier-investissement-immobilier',
    title: 'Comment préparer son premier investissement immobilier ?',
    category: 'Investissement',
    excerpt:
      'Définir son horizon, sécuriser son budget global et choisir une zone adaptée à sa stratégie locative ou patrimoniale.',
    content: [
      'Un premier investissement immobilier commence toujours par un cadrage réaliste : objectif (revenus complémentaires, résidence future ou constitution patrimoniale), budget global incluant les frais annexes et horizon de détention.',
      'Le choix de l’emplacement reste déterminant. À Yaoundé, Douala ou Kribi, chaque quartier répond à une demande distincte : résidentielle, professionnelle, étudiante ou saisonnière.',
      'Avant de vous engager, intégrez les charges d’entretien, la vacance locative possible et les coûts de gestion afin d’évaluer un rendement net prudent.',
    ],
    publishedAt: '2025-12-22',
    status: 'publie',
    readTime: '5 min',
    imageUrl: SITE_MEDIA.immeubleAkwa,
  },
  {
    id: 'art-gestion-locative',
    slug: 'pourquoi-confier-la-gestion-de-son-bien',
    title: 'Pourquoi confier la gestion de son bien à une agence agréée ?',
    category: 'Gestion locative',
    excerpt:
      'Sélection des locataires, régularité des encaissements et coordination des travaux : les apports concrets d’une gérance structurée.',
    content: [
      'Gérer soi-même un logement ou un immeuble demande une présence continue pour les visites, la rédaction des contrats, le suivi des loyers et la gestion des imprévus techniques.',
      'Confier ce mandat à une agence agréée permet de structurer la relation locative, de limiter les vacances entre deux occupants et de centraliser le suivi administratif.',
      'Pour les propriétaires établis à l’étranger, disposer d’un interlocuteur local permanent à Yaoundé ou Douala constitue un levier de sérénité essentiel.',
    ],
    publishedAt: '2025-12-10',
    status: 'publie',
    readTime: '3 min',
    imageUrl: SITE_MEDIA.cabinetConseil,
  },
  {
    id: 'art-choisir-appartement',
    slug: 'criteres-choix-appartement-yaounde-douala',
    title: 'Les critères essentiels pour bien choisir un appartement',
    category: 'Conseils immobiliers',
    excerpt:
      'Accessibilité, luminosité, sécurité de la résidence, eau et électricité : la grille de lecture pratique avant de signer un bail.',
    content: [
      'Au-delà de la surface et du prix affiché, la qualité de vie dans un appartement dépend directement de son accessibilité quotidienne, de la ventilation naturelle et de la fiabilité des réseaux.',
      'Vérifiez lors de la visite l’approvisionnement en eau, la présence éventuelle de solutions de secours électrique, la sécurité d’accès et l’état général des parties communes.',
      'Prenez enfin le temps de relire les clauses du bail, les modalités de caution et la répartition exacte des charges.',
    ],
    publishedAt: '2025-11-28',
    status: 'publie',
    readTime: '4 min',
    imageUrl: SITE_MEDIA.penthouseBonapriso,
  },
  {
    id: 'art-investir-diaspora',
    slug: 'investir-au-cameroun-depuis-l-etranger',
    title: 'Investir au Cameroun depuis l’étranger : points de vigilance',
    category: 'Investissement',
    excerpt:
      'Organiser son acquisition à distance en s’appuyant sur des procédures claires, un mandat écrit et des contrôles vérifiables.',
    content: [
      'Investir depuis la diaspora expose souvent aux risques liés à l’éloignement et aux informations incomplètes lorsqu’aucun cadre professionnel n’est établi.',
      'La méthode recommandée consiste à formaliser un cahier des charges écrit, à exiger la vérification préalable des documents juridiques et à conserver une traçabilité de chaque étape.',
      'CODECIS accompagne les clients résidant à l’étranger par téléphone, e-mail, WhatsApp et rendez-vous planifiés dans ses agences de Yaoundé et Douala.',
    ],
    publishedAt: '2025-11-12',
    status: 'a_valider',
    validationNote: 'Synthèse éditoriale à relire avant diffusion grand public.',
    readTime: '4 min',
    imageUrl: SITE_MEDIA.villaBastos,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Comment trouver un bien immobilier avec CODECIS ?',
    answer:
      'Utilisez le moteur de recherche et les filtres de la page Nos biens (ville, quartier, catégorie, budget, transaction). Vous pouvez aussi nous transmettre votre cahier des charges via la page Contact ou WhatsApp pour recevoir une sélection adaptée.',
  },
  {
    id: 'faq-2',
    question: 'Comment organiser une visite ?',
    answer:
      'Depuis la fiche de chaque bien, vous pouvez envoyer une demande de visite ou cliquer sur WhatsApp avec la référence du bien préremplie. Un conseiller vous confirme le créneau selon la disponibilité du bien.',
  },
  {
    id: 'faq-3',
    question: 'Comment confier mon bien à l’agence ?',
    answer:
      'Rendez-vous sur la page Confier mon bien et complétez les 4 étapes (nature du projet, caractéristiques, photos optionnelles et coordonnées). Aucune annonce n’est publiée automatiquement : notre équipe vérifie et valide chaque dossier avant diffusion.',
  },
  {
    id: 'faq-4',
    question: 'CODECIS propose-t-elle la gestion locative ?',
    answer:
      'Oui. Nous assurons la recherche de locataires, le suivi des contrats, l’encaissement des loyers, le suivi des paiements, la coordination de l’entretien et la communication régulière avec les propriétaires.',
  },
  {
    id: 'faq-5',
    question: 'Puis-je investir depuis l’étranger ?',
    answer:
      'Oui, nos agences de Yaoundé et de Douala accompagnent les clients de la diaspora par téléphone, e-mail et WhatsApp, avec un suivi structuré des dossiers et une orientation vers les professionnels habilités (notaire, juriste, géomètre).',
  },
  {
    id: 'faq-6',
    question: 'Comment vérifier les documents d’un terrain ?',
    answer:
      'La vérification comprend généralement l’examen du titre foncier et des actes de propriété auprès des services compétents, la confirmation de l’identité du vendeur et le contrôle physique des limites sur site. Notre équipe juridique accompagne cette démarche en lien avec les officiers ministériels compétents.',
  },
  {
    id: 'faq-7',
    question: 'Dans quelles villes CODECIS intervient-elle ?',
    answer:
      'Nos deux agences physiques sont basées à Yaoundé (Mvog-Mbi, immeuble CCA Bank) et à Douala (Bonamoussadi). Nous traitons également des biens à Kribi et dans d’autres zones couvertes par nos mandats.',
  },
  {
    id: 'faq-8',
    question: 'Comment contacter un conseiller ?',
    answer:
      'Du lundi au vendredi, de 9 h à 18 h, par téléphone au +237 675 19 52 03 (Yaoundé) ou +237 656 24 83 65 (Douala), par e-mail à info@codecis.com, sur WhatsApp ou via le formulaire de contact.',
  },
];
