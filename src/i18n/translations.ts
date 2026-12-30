import type { Locale } from '../types';

export interface Translations {
  nav: {
    home: string;
    properties: string;
    services: string;
    invest: string;
    agency: string;
    news: string;
    contact: string;
    appointments: string;
    favorites: string;
    submitProperty: string;
    forRent: string;
    forSale: string;
    viewAll: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    scrollHint: string;
    buyTab: string;
    rentTab: string;
    searchCta: string;
    city: string;
    neighborhood: string;
    category: string;
    minBudget: string;
    maxBudget: string;
    bedrooms: string;
    furnished: string;
    all: string;
    yes: string;
    no: string;
  };
  trust: {
    since2001: string;
    since2001Sub: string;
    accredited2004: string;
    accredited2004Sub: string;
    twoAgencies: string;
    twoAgenciesSub: string;
    cfc2018: string;
    cfc2018Sub: string;
  };
  sections: {
    showcaseTitle: string;
    showcaseDesc: string;
    seeAllProperties: string;
    categoriesTitle: string;
    aboutTitle: string;
    aboutBody: string;
    aboutCta: string;
    servicesTitle: string;
    threeDTitle: string;
    threeDDisclaimer: string;
    investTitle: string;
    investBody: string;
    investCta: string;
    investAdvisor: string;
    processTitle: string;
    zonesTitle: string;
    ownersTitle: string;
    ownersBody: string;
    ownersEstimate: string;
    ownersSubmit: string;
    newsTitle: string;
    faqTitle: string;
    finalTitle: string;
    finalBody: string;
    finalContact: string;
    finalWhatsApp: string;
  };
  common: {
    sale: string;
    rent: string;
    available: string;
    viewDetails: string;
    compare: string;
    compared: string;
    favorite: string;
    favorited: string;
    illustrationBadge: string;
    unconfirmedPeriod: string;
    loading: string;
    noResults: string;
    resetFilters: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  fr: {
    nav: {
      home: 'Accueil',
      properties: 'Nos biens',
      services: 'Nos services',
      invest: 'Investir',
      agency: "L'agence",
      news: 'Actualités',
      contact: 'Contact',
      appointments: 'Prendre RDV',
      favorites: 'Favoris',
      submitProperty: 'Confier mon bien',
      forRent: 'À louer',
      forSale: 'À vendre',
      viewAll: 'Voir tout le catalogue',
    },
    hero: {
      kicker: 'CODECIS IMMOBILIER — DEPUIS 2001',
      title: "Vos ambitions immobilières méritent une adresse d'exception.",
      subtitle:
        'Achetez, louez, vendez ou confiez la gestion de votre patrimoine immobilier à une agence agréée qui vous accompagne à chaque étape de votre projet au Cameroun.',
      primaryCta: 'Découvrir nos biens',
      secondaryCta: 'Confier mon bien',
      scrollHint: 'Défiler',
      buyTab: 'Acheter',
      rentTab: 'Louer',
      searchCta: 'Rechercher un bien',
      city: 'Ville',
      neighborhood: 'Quartier',
      category: 'Type de bien',
      minBudget: 'Budget min.',
      maxBudget: 'Budget max.',
      bedrooms: 'Chambres',
      furnished: 'Meublé',
      all: 'Tous',
      yes: 'Meublé',
      no: 'Non meublé',
    },
    trust: {
      since2001: 'Depuis 2001',
      since2001Sub: 'Ancrage et continuité au Cameroun',
      accredited2004: 'Agrément 2004',
      accredited2004Sub: 'Carte professionnelle N° 0007A',
      twoAgencies: '2 agences',
      twoAgenciesSub: 'Yaoundé (Mvog-Mbi) & Douala',
      cfc2018: 'Crédit Foncier 2018',
      cfc2018Sub: 'Sélectionnée parmi 5 agences',
    },
    sections: {
      showcaseTitle: 'Des biens à la hauteur de vos ambitions.',
      showcaseDesc:
        "Explorez notre sélection de propriétés et trouvez l'adresse qui correspond à votre mode de vie, à vos projets ou à votre stratégie d'investissement.",
      seeAllProperties: 'Voir tous les biens',
      categoriesTitle: 'À chaque projet, son espace.',
      aboutTitle: 'Une expertise construite sur la confiance.',
      aboutBody:
        'Fondée en 2001, CODECIS accompagne les particuliers, les entreprises et les investisseurs dans leurs projets immobiliers. Notre équipe pluridisciplinaire associe expertise commerciale, accompagnement juridique et compétences techniques afin de proposer un service adapté à chaque projet.',
      aboutCta: 'Découvrir notre agence',
      servicesTitle: "Bien plus qu'une agence immobilière.",
      threeDTitle: 'Imaginez votre prochain espace de vie.',
      threeDDisclaimer:
        "Illustration architecturale générique en 3D — ne représente pas un bien actuellement commercialisé.",
      investTitle: "Construisez aujourd'hui le patrimoine de demain.",
      investBody:
        'CODECIS accompagne les investisseurs locaux et internationaux dans l’identification, l’évaluation et la concrétisation de leurs projets immobiliers au Cameroun.',
      investCta: 'Découvrir les opportunités',
      investAdvisor: 'Parler à un conseiller',
      processTitle: 'Votre projet immobilier, en quatre étapes.',
      zonesTitle: 'Nos zones d’intervention au Cameroun.',
      ownersTitle: 'Votre patrimoine mérite une gestion à la hauteur.',
      ownersBody:
        'Confiez la commercialisation ou la gestion de votre bien à une équipe qui vous accompagne dans sa valorisation, la recherche de locataires ou d’acquéreurs et le suivi de votre projet.',
      ownersEstimate: 'Faire estimer mon bien',
      ownersSubmit: 'Confier mon bien',
      newsTitle: 'Actualités et conseils.',
      faqTitle: 'Questions fréquentes.',
      finalTitle: 'Donnons vie à votre projet immobilier.',
      finalBody:
        'Notre équipe est à votre disposition pour comprendre vos besoins et vous accompagner dans vos démarches.',
      finalContact: 'Contacter un conseiller',
      finalWhatsApp: 'Discuter sur WhatsApp',
    },
    common: {
      sale: 'Vente',
      rent: 'Location',
      available: 'Disponible',
      viewDetails: 'Voir la fiche',
      compare: 'Comparer',
      compared: 'Comparé',
      favorite: 'Favori',
      favorited: 'Enregistré',
      illustrationBadge: 'Illustration',
      unconfirmedPeriod: 'Périodicité à confirmer',
      loading: 'Chargement...',
      noResults: 'Aucun bien ne correspond à ces critères.',
      resetFilters: 'Réinitialiser les filtres',
    },
  },
  en: {
    nav: {
      home: 'Home',
      properties: 'Properties',
      services: 'Services',
      invest: 'Invest',
      agency: 'Agency',
      news: 'Insights',
      contact: 'Contact',
      appointments: 'Book visit',
      favorites: 'Favorites',
      submitProperty: 'List a property',
      forRent: 'For rent',
      forSale: 'For sale',
      viewAll: 'View all properties',
    },
    hero: {
      kicker: 'CODECIS REAL ESTATE — SINCE 2001',
      title: 'Your real estate ambitions deserve an exceptional address.',
      subtitle:
        'Buy, rent, sell or entrust your property management to a state-licensed agency supporting every stage of your project in Cameroon.',
      primaryCta: 'Explore properties',
      secondaryCta: 'List a property',
      scrollHint: 'Scroll',
      buyTab: 'Buy',
      rentTab: 'Rent',
      searchCta: 'Search properties',
      city: 'City',
      neighborhood: 'Neighborhood',
      category: 'Property type',
      minBudget: 'Min budget',
      maxBudget: 'Max budget',
      bedrooms: 'Bedrooms',
      furnished: 'Furnished',
      all: 'All',
      yes: 'Furnished',
      no: 'Unfurnished',
    },
    trust: {
      since2001: 'Since 2001',
      since2001Sub: 'Continuous presence in Cameroon',
      accredited2004: 'Licensed 2004',
      accredited2004Sub: 'Professional card No. 0007A',
      twoAgencies: '2 offices',
      twoAgenciesSub: 'Yaoundé (Mvog-Mbi) & Douala',
      cfc2018: 'Crédit Foncier 2018',
      cfc2018Sub: 'Selected among 5 agencies',
    },
    sections: {
      showcaseTitle: 'Properties worthy of your ambitions.',
      showcaseDesc:
        'Browse our property selection and find the address suited to your lifestyle, business plans or investment strategy.',
      seeAllProperties: 'See all properties',
      categoriesTitle: 'The right space for every project.',
      aboutTitle: 'Expertise built on lasting trust.',
      aboutBody:
        'Founded in 2001, CODECIS advises individuals, companies and investors on their real estate projects, uniting commercial, legal and technical expertise.',
      aboutCta: 'Discover our agency',
      servicesTitle: 'More than a real estate agency.',
      threeDTitle: 'Envision your next living space.',
      threeDDisclaimer:
        'Generic 3D architectural illustration — does not represent a currently listed property.',
      investTitle: 'Build tomorrow’s portfolio today.',
      investBody:
        'CODECIS supports local and international investors in identifying, evaluating and executing real estate projects in Cameroon.',
      investCta: 'Explore opportunities',
      investAdvisor: 'Speak with an advisor',
      processTitle: 'Your real estate project in four steps.',
      zonesTitle: 'Our coverage areas in Cameroon.',
      ownersTitle: 'Your assets deserve attentive management.',
      ownersBody:
        'Entrust the marketing or rental management of your property to a licensed team focused on valuation, tenant sourcing and ongoing follow-up.',
      ownersEstimate: 'Request valuation',
      ownersSubmit: 'List my property',
      newsTitle: 'News & advisory.',
      faqTitle: 'Frequently asked questions.',
      finalTitle: 'Let’s bring your real estate project to life.',
      finalBody:
        'Our team is ready to understand your goals and guide you through every step.',
      finalContact: 'Contact an advisor',
      finalWhatsApp: 'Chat on WhatsApp',
    },
    common: {
      sale: 'Sale',
      rent: 'Rent',
      available: 'Available',
      viewDetails: 'View listing',
      compare: 'Compare',
      compared: 'Compared',
      favorite: 'Save',
      favorited: 'Saved',
      illustrationBadge: 'Illustration',
      unconfirmedPeriod: 'Billing period to confirm',
      loading: 'Loading...',
      noResults: 'No properties match these criteria.',
      resetFilters: 'Reset filters',
    },
  },
  es: {
    nav: {
      home: 'Inicio',
      properties: 'Propiedades',
      services: 'Servicios',
      invest: 'Invertir',
      agency: 'Agencia',
      news: 'Actualidad',
      contact: 'Contacto',
      appointments: 'Agendar visita',
      favorites: 'Favoritos',
      submitProperty: 'Confiar inmueble',
      forRent: 'Alquiler',
      forSale: 'Venta',
      viewAll: 'Ver todo el catálogo',
    },
    hero: {
      kicker: 'CODECIS INMOBILIARIA — DESDE 2001',
      title: 'Sus ambiciones inmobiliarias merecen una dirección excepcional.',
      subtitle:
        'Compre, alquile, venda o confíe la gestión de su patrimonio inmobiliario a una agencia autorizada en Camerún.',
      primaryCta: 'Explorar propiedades',
      secondaryCta: 'Confiar mi inmueble',
      scrollHint: 'Desplazar',
      buyTab: 'Comprar',
      rentTab: 'Alquilar',
      searchCta: 'Buscar propiedad',
      city: 'Ciudad',
      neighborhood: 'Barrio',
      category: 'Tipo de bien',
      minBudget: 'Presup. mín.',
      maxBudget: 'Presup. máx.',
      bedrooms: 'Habitaciones',
      furnished: 'Amueblado',
      all: 'Todos',
      yes: 'Amueblado',
      no: 'Sin amueblar',
    },
    trust: {
      since2001: 'Desde 2001',
      since2001Sub: 'Presencia continua en Camerún',
      accredited2004: 'Licencia 2004',
      accredited2004Sub: 'Tarjeta profesional N° 0007A',
      twoAgencies: '2 agencias',
      twoAgenciesSub: 'Yaundé (Mvog-Mbi) y Duala',
      cfc2018: 'Crédit Foncier 2018',
      cfc2018Sub: 'Seleccionada entre 5 agencias',
    },
    sections: {
      showcaseTitle: 'Propiedades a la altura de sus objetivos.',
      showcaseDesc:
        'Explore nuestra selección inmobiliaria y encuentre la dirección adecuada para su proyecto o estrategia de inversión.',
      seeAllProperties: 'Ver todas las propiedades',
      categoriesTitle: 'Un espacio para cada proyecto.',
      aboutTitle: 'Experiencia construida sobre la confianza.',
      aboutBody:
        'Fundada en 2001, CODECIS acompaña a particulares, empresas e inversores con rigor comercial, jurídico y técnico.',
      aboutCta: 'Conocer la agencia',
      servicesTitle: 'Mucho más que una agencia inmobiliaria.',
      threeDTitle: 'Imagine su próximo espacio.',
      threeDDisclaimer:
        'Ilustración arquitectónica genérica en 3D — no representa una propiedad actualmente en venta.',
      investTitle: 'Construya hoy el patrimonio del mañana.',
      investBody:
        'Acompañamos a inversores locales e internacionales en la evaluación y ejecución de proyectos inmobiliarios en Camerún.',
      investCta: 'Ver oportunidades',
      investAdvisor: 'Hablar con un asesor',
      processTitle: 'Su proyecto inmobiliario en cuatro pasos.',
      zonesTitle: 'Zonas de intervención en Camerún.',
      ownersTitle: 'Su patrimonio merece una gestión rigurosa.',
      ownersBody:
        'Confíe la venta o gestión de su propiedad a un equipo comprometido con su valoración y seguimiento.',
      ownersEstimate: 'Solicitar valoración',
      ownersSubmit: 'Confiar mi bien',
      newsTitle: 'Noticias y consejos.',
      faqTitle: 'Preguntas frecuentes.',
      finalTitle: 'Demos vida a su proyecto inmobiliario.',
      finalBody:
        'Nuestro equipo está disponible para analizar sus necesidades y acompañarle.',
      finalContact: 'Contactar un asesor',
      finalWhatsApp: 'Hablar por WhatsApp',
    },
    common: {
      sale: 'Venta',
      rent: 'Alquiler',
      available: 'Disponible',
      viewDetails: 'Ver ficha',
      compare: 'Comparar',
      compared: 'Comparado',
      favorite: 'Guardar',
      favorited: 'Guardado',
      illustrationBadge: 'Ilustración',
      unconfirmedPeriod: 'Periodicidad por confirmar',
      loading: 'Cargando...',
      noResults: 'Ninguna propiedad coincide con estos criterios.',
      resetFilters: 'Restablecer filtros',
    },
  },
};
