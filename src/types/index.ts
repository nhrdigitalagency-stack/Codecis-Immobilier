export type Locale = 'fr' | 'en' | 'es';

export type TransactionType = 'vente' | 'location';

export type PropertyCategory =
  | 'Villa'
  | 'Résidence'
  | 'Appartement'
  | 'Studio'
  | 'Immeuble'
  | 'Terrain'
  | 'Bureau'
  | 'Boutique'
  | 'Campement'
  | 'Fonds de commerce';

export type PropertyStatus =
  | 'brouillon'
  | 'disponible'
  | 'reserve'
  | 'loue'
  | 'vendu'
  | 'archive';

export type BillingPeriod = 'total' | 'a_confirmer' | 'mois' | 'jour' | 'nuit';

export interface PropertyRecord {
  id: string;
  reference: string;
  slug: string;
  title: string;
  transactionType: TransactionType;
  category: PropertyCategory;
  price: number;
  currency: 'FCFA';
  billingPeriod: BillingPeriod;
  city: string;
  neighborhood: string;
  address?: string;
  surface: number | null;
  rooms: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  furnished: boolean | null;
  status: PropertyStatus;
  featured: boolean;
  publishedAt: string;
  updatedAt: string;
  description: string;
  features: string[];
  /** Indicates photo is an architectural illustration pending migration of original codecis.com media */
  imageUrl?: string;
  isIllustrationImage: boolean;
  blueprintVariant: 'villa' | 'apartment' | 'building' | 'camp' | 'studio';
  verificationNote: string;
  lat?: number;
  lng?: number;
}

export interface ServiceRecord {
  id: string;
  slug: string;
  index: string;
  title: string;
  shortDescription: string;
  description: string;
  deliverables: string[];
  benefits: string[];
  availabilityNote?: string;
  imageUrl?: string;
}

export interface ArticleRecord {
  id: string;
  slug: string;
  title: string;
  category:
    | 'Conseils immobiliers'
    | 'Investissement'
    | 'Actualité du marché'
    | 'Droit immobilier'
    | 'Gestion locative'
    | 'Construction et rénovation';
  excerpt: string;
  content: string[];
  publishedAt: string;
  status: 'publie' | 'a_valider';
  validationNote?: string;
  readTime: string;
  imageUrl?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export type LeadSource =
  | 'Site internet'
  | 'Facebook'
  | 'Instagram'
  | 'Google'
  | 'WhatsApp'
  | 'Recommandation'
  | 'Autres';

export type LeadStatus = 'nouveau' | 'contacte' | 'qualifie' | 'clos';

export interface LeadRecord {
  id: string;
  type: 'visite' | 'contact' | 'estimation' | 'investissement' | 'service';
  fullName: string;
  phone: string;
  email?: string;
  propertyRef?: string;
  propertyTitle?: string;
  subject?: string;
  service?: string;
  message: string;
  source: LeadSource;
  status: LeadStatus;
  createdAt: string;
  preferredDate?: string;
  utmSource?: string;
  notes?: string;
}

export interface OwnerSubmissionRecord {
  id: string;
  projectType: 'vendre' | 'louer' | 'gerer' | 'estimer';
  category: string;
  city: string;
  neighborhood: string;
  address?: string;
  surface?: string;
  rooms?: string;
  desiredPrice?: string;
  description: string;
  photoNames: string[];
  fullName: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  preferredContact: 'telephone' | 'whatsapp' | 'email';
  status: 'en_attente' | 'en_revue' | 'valide' | 'refuse';
  createdAt: string;
}

export type AdminRole = 'super_admin' | 'admin' | 'agent' | 'editeur';

export interface AdminUser {
  email: string;
  role: AdminRole;
  displayName: string;
}

export type VisitMode = 'physique' | 'virtuelle';

export type VirtualPlatform = 'whatsapp_video' | 'google_meet' | 'zoom';

export type AppointmentStatus =
  | 'en_attente'
  | 'confirme'
  | 'replanifie'
  | 'effectue'
  | 'annule';

export interface AppointmentRecord {
  id: string;
  bookingCode: string;
  visitMode: VisitMode;
  virtualPlatform?: VirtualPlatform;
  propertyId?: string;
  propertyRef?: string;
  propertyTitle?: string;
  agencyCity: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:00"
  fullName: string;
  phone: string;
  email?: string;
  notes?: string;
  status: AppointmentStatus;
  createdAt: string;
}

