import { INITIAL_PROPERTIES } from '../data/properties';
import { ARTICLES_DATA } from '../data/content';
import type {
  AppointmentRecord,
  ArticleRecord,
  LeadRecord,
  OwnerSubmissionRecord,
  PropertyRecord,
} from '../types';

const KEYS = {
  properties: 'codecis_demo_properties_v2',
  leads: 'codecis_demo_leads_v1',
  submissions: 'codecis_demo_submissions_v1',
  articles: 'codecis_demo_articles_v2',
  appointments: 'codecis_demo_appointments_v1',
};

/**
 * Couche de services découplée (prête pour Supabase).
 * Mode démonstration clairement identifié tant que VITE_SUPABASE_URL et
 * VITE_SUPABASE_ANON_KEY ne sont pas renseignés.
 */
export const isSupabaseConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
);

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export const dataService = {
  getProperties(): PropertyRecord[] {
    const stored = readStorage<PropertyRecord[] | null>(KEYS.properties, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      return INITIAL_PROPERTIES;
    }
    return stored;
  },

  saveProperties(items: PropertyRecord[]): void {
    writeStorage(KEYS.properties, items);
  },

  upsertProperty(item: PropertyRecord): PropertyRecord[] {
    const list = this.getProperties();
    const exists = list.some((p) => p.id === item.id);
    const updated = exists
      ? list.map((p) => (p.id === item.id ? { ...item, updatedAt: new Date().toISOString().slice(0, 10) } : p))
      : [{ ...item, updatedAt: new Date().toISOString().slice(0, 10) }, ...list];
    this.saveProperties(updated);
    return updated;
  },

  deleteProperty(id: string): PropertyRecord[] {
    const updated = this.getProperties().filter((p) => p.id !== id);
    this.saveProperties(updated);
    return updated;
  },

  getLeads(): LeadRecord[] {
    return readStorage<LeadRecord[]>(KEYS.leads, []);
  },

  addLead(payload: Omit<LeadRecord, 'id' | 'createdAt' | 'status'>): LeadRecord {
    const record: LeadRecord = {
      ...payload,
      id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      status: 'nouveau',
      createdAt: new Date().toISOString(),
    };
    const next = [record, ...this.getLeads()];
    writeStorage(KEYS.leads, next);
    return record;
  },

  updateLeadStatus(id: string, status: LeadRecord['status']): LeadRecord[] {
    const next = this.getLeads().map((l) => (l.id === id ? { ...l, status } : l));
    writeStorage(KEYS.leads, next);
    return next;
  },

  getSubmissions(): OwnerSubmissionRecord[] {
    return readStorage<OwnerSubmissionRecord[]>(KEYS.submissions, []);
  },

  addSubmission(
    payload: Omit<OwnerSubmissionRecord, 'id' | 'createdAt' | 'status'>
  ): OwnerSubmissionRecord {
    const record: OwnerSubmissionRecord = {
      ...payload,
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      status: 'en_attente',
      createdAt: new Date().toISOString(),
    };
    const next = [record, ...this.getSubmissions()];
    writeStorage(KEYS.submissions, next);
    return record;
  },

  updateSubmissionStatus(
    id: string,
    status: OwnerSubmissionRecord['status']
  ): OwnerSubmissionRecord[] {
    const next = this.getSubmissions().map((s) => (s.id === id ? { ...s, status } : s));
    writeStorage(KEYS.submissions, next);
    return next;
  },

  getArticles(): ArticleRecord[] {
    const stored = readStorage<ArticleRecord[] | null>(KEYS.articles, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      return ARTICLES_DATA;
    }
    return stored;
  },

  saveArticles(items: ArticleRecord[]): void {
    writeStorage(KEYS.articles, items);
  },

  getAppointments(): AppointmentRecord[] {
    return readStorage<AppointmentRecord[]>(KEYS.appointments, []);
  },

  isSlotBooked(date: string, timeSlot: string, agencyCity: string, propertyRef?: string): boolean {
    return this.getAppointments().some(
      (a) =>
        a.status !== 'annule' &&
        a.date === date &&
        a.timeSlot === timeSlot &&
        ((propertyRef && a.propertyRef === propertyRef) || a.agencyCity === agencyCity)
    );
  },

  addAppointment(
    payload: Omit<AppointmentRecord, 'id' | 'bookingCode' | 'createdAt' | 'status'>
  ): AppointmentRecord {
    const codeSuffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    const record: AppointmentRecord = {
      ...payload,
      id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      bookingCode: `RDV-${payload.date.replace(/-/g, '').slice(2)}-${codeSuffix}`,
      status: 'en_attente',
      createdAt: new Date().toISOString(),
    };
    const next = [record, ...this.getAppointments()];
    writeStorage(KEYS.appointments, next);
    return record;
  },

  updateAppointmentStatus(
    id: string,
    status: AppointmentRecord['status']
  ): AppointmentRecord[] {
    const next = this.getAppointments().map((a) => (a.id === id ? { ...a, status } : a));
    writeStorage(KEYS.appointments, next);
    return next;
  },

  trackEvent(eventName: string, payload?: Record<string, unknown>): void {
    // Prepared hook for GA4 / GTM respecting cookie consent
    const consent = typeof window !== 'undefined' ? window.localStorage.getItem('codecis_cookie_consent') : null;
    if (consent !== 'accepted') return;
    const w = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
    if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push({ event: eventName, ...payload });
    }
  },
};
