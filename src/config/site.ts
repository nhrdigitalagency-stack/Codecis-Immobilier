export const SITE_MEDIA = {
  villaJardin: '/assets/aistudio/WhatsApp-Image-2026-05-05-at-17.15.57-1_69de4f74.jpeg',
  villaGrise: '/assets/aistudio/WhatsApp-Image-2026-10-27-at-09.24.42-2_64ee92df.jpeg',
  immeubleR3Gris: '/assets/aistudio/WhatsApp-Image-2025-09-11-at-17.06.34_f598f3de.jpeg',
  immeubleCarrele: '/assets/aistudio/WhatsApp-Image-2026-03-30-at-16.54.21_5b7d8caa.jpeg',
  residencePeche: '/assets/aistudio/WhatsApp-Image-2026-05-08-at-19.04.55_f2c6b2e9.jpeg',
  immeubleJaune: '/assets/aistudio/WhatsApp-Image-2026-10-19-at-17.23.28-1-1_adfbff12.jpeg',
  villaColonnes: '/assets/aistudio/WhatsApp-Image-2026-08-13-at-15.02.51_7c3fcfbd.jpeg',
} as const;

export const SITE_CONFIG = {
  brandName: 'CODECIS Immobilier',
  shortName: 'CODECIS',
  legalName: 'CODECIS SARL',
  foundedYear: 2001,
  accreditedYear: 2004,
  referenceUrl: 'https://codecis.com/',
  whatsappBase: 'https://wa.me/237675195203',
  primaryEmail: 'info@codecis.com',
  secondaryEmail: 'codecis@yahoo.fr',
  hours: 'Lundi au vendredi, de 9 h à 18 h',
  hoursEn: 'Monday to Friday, 9:00 AM – 6:00 PM',
  hoursEs: 'Lunes a viernes, de 9:00 a 18:00',
  administrative: {
    decision: 'N° 000052/Z.1.1/MINUH/H230 du 19 mars 2004',
    professionalCard: 'N° 0007A',
    tradeRegister: 'R.C/YAO/2021/B/1698',
    taxpayerNumber: 'M09216423805A',
    poBox: 'B.P. 4735 Yaoundé, Cameroun',
  },
  phones: {
    primary: '+237 675 19 52 03',
    secondary: '+237 698 38 82 04',
    additional: '+237 699 95 79 64',
    landline: '+237 222 22 10 98',
    douala: '+237 656 24 83 65',
  },
  agencies: [
    {
      id: 'yaounde',
      city: 'Yaoundé',
      label: 'Siège social — Yaoundé',
      address: "Boulevard de l'Unité, immeuble CCA Bank, deuxième étage, carrefour Mvog-Mbi",
      poBox: 'B.P. 4735 Yaoundé, Cameroun',
      phones: ['+237 675 19 52 03', '+237 698 38 82 04', '+237 699 95 79 64', '+237 222 22 10 98'],
      email: 'info@codecis.com',
      hours: 'Lundi au vendredi, de 9 h à 18 h',
      mapsQuery: 'https://www.openstreetmap.org/search?query=Mvog-Mbi%20Yaound%C3%A9%20Cameroun',
      lat: 3.848,
      lng: 11.519,
    },
    {
      id: 'douala',
      city: 'Douala',
      label: 'Agence — Douala',
      address: 'Quartier Bonamoussadi, à proximité du rond-point',
      poBox: 'Douala, Cameroun',
      phones: ['+237 656 24 83 65'],
      email: 'info@codecis.com',
      hours: 'Lundi au vendredi, de 9 h à 18 h',
      mapsQuery: 'https://www.openstreetmap.org/search?query=Bonamoussadi%20Douala%20Cameroun',
      lat: 4.093,
      lng: 9.742,
    },
  ],
  history: [
    {
      year: '2001',
      title: 'Création de CODECIS',
      description: 'Lancement des activités de courtage et d’accompagnement immobilier au Cameroun.',
    },
    {
      year: '2004',
      title: 'Agrément d’État',
      description: 'Obtention de la carte professionnelle N° 0007A (Décision N° 000052/Z.1.1/MINUH/H230 du 19 mars 2004).',
    },
    {
      year: '2004',
      title: 'Fondation de l’ANAIC',
      description: 'Participation à la création de l’Association Nationale des Agents Immobiliers Agréés du Cameroun.',
    },
    {
      year: '2018',
      title: 'Sélection par le Crédit Foncier',
      description: 'Retenue parmi cinq agences immobilières par le Crédit Foncier du Cameroun.',
    },
    {
      year: '2021',
      title: 'Passage en SARL',
      description: 'Évolution statutaire vers CODECIS SARL (R.C/YAO/2021/B/1698).',
    },
    {
      year: '2022',
      title: 'Ouverture de l’agence de Douala',
      description: 'Implantation permanente au quartier Bonamoussadi pour accompagner le marché du littoral.',
    },
  ],
  values: [
    {
      title: 'Transparence',
      description: 'Présentation honnête des dossiers, des conditions de mandat et des éléments à vérifier.',
    },
    {
      title: 'Confidentialité',
      description: 'Traitement discret des projets patrimoniaux, des vendeurs, des acquéreurs et des locataires.',
    },
    {
      title: 'Éthique professionnelle',
      description: 'Exercice encadré par l’agrément d’État et les usages de la profession immobilière agréée.',
    },
    {
      title: 'Accompagnement personnalisé',
      description: 'Chaque recherche, vente ou gestion est suivie selon les objectifs réels du client.',
    },
    {
      title: 'Rigueur',
      description: 'Contrôle des informations connues avant communication et suivi méthodique des étapes.',
    },
    {
      title: 'Réactivité',
      description: 'Prise en charge fluide des demandes par téléphone, e-mail, WhatsApp ou en agence.',
    },
  ],
  teamRoles: [
    { role: 'Direction générale', scope: 'Pilotage stratégique, mandats majeurs et relations institutionnelles.' },
    { role: 'Équipe commerciale', scope: 'Prospection, visites accompagnées et suivi des acquéreurs et locataires.' },
    { role: 'Chargés de mission', scope: 'Déploiement des dossiers spécifiques, terrains et investissements.' },
    { role: 'Juriste', scope: 'Vérification des actes, contrats de bail et conformité administrative.' },
    { role: 'Architecte DPLG', scope: 'Conception de plans, études volumétriques et dossiers de permis.' },
    { role: 'Ingénieur en génie civil', scope: 'Analyses structurelles, faisabilité technique et suivi de chantier.' },
    { role: 'Techniciens du bâtiment', scope: 'Maintenance, rénovation, maçonnerie, plomberie, électricité et finitions.' },
    { role: 'Assistance de direction', scope: 'Coordination administrative, accueil en agence et suivi des rendez-vous.' },
  ],
  zones: [
    {
      city: 'Yaoundé',
      neighborhoods: ['Bastos', 'Odza', 'Omnisports', 'Essos', 'Cité Verte', 'Etoudi', 'Nkozoa', 'Mvan', 'Awae', 'Ahala', 'Mfandena', 'Abang'],
      summary: 'Résidences diplomatiques, immeubles de rapport, appartements meublés et foncier urbain.',
    },
    {
      city: 'Douala',
      neighborhoods: ['Bonamoussadi', 'Yassa', 'Bonapriso', 'Akwa', 'Bonanjo'],
      summary: 'Logements résidentiels, locaux professionnels et accompagnement des projets sur le littoral.',
    },
    {
      city: 'Kribi',
      neighborhoods: ['Kribi centre', 'Littoral', 'Campements équipés'],
      summary: 'Biens résidentiels, immeubles, campements équipés et opportunités balnéaires.',
    },
  ],
} as const;

export const RENT_CATEGORIES = [
  { label: 'Appartements', category: 'Appartement', furnished: 'all' },
  { label: 'Appartements meublés', category: 'Appartement', furnished: 'true' },
  { label: 'Villas', category: 'Villa', furnished: 'all' },
  { label: 'Villas meublées', category: 'Villa', furnished: 'true' },
  { label: 'Studios', category: 'Studio', furnished: 'all' },
  { label: 'Studios meublés', category: 'Studio', furnished: 'true' },
  { label: 'Boutiques', category: 'Boutique', furnished: 'all' },
  { label: 'Bureaux', category: 'Bureau', furnished: 'all' },
  { label: 'Campements équipés', category: 'Campement', furnished: 'true' },
] as const;

export const SALE_CATEGORIES = [
  { label: 'Villas', category: 'Villa' },
  { label: 'Terrains', category: 'Terrain' },
  { label: 'Immeubles', category: 'Immeuble' },
  { label: 'Fonds de commerce', category: 'Fonds de commerce' },
] as const;
