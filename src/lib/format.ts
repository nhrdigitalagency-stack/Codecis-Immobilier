import { SITE_CONFIG } from '../config/site';
import type {
  AppointmentRecord,
  AppointmentStatus,
  BillingPeriod,
  PropertyRecord,
  PropertyStatus,
  VirtualPlatform,
} from '../types';

export function formatFCFA(amount: number): string {
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(amount)} FCFA`;
}

export function formatBillingPeriod(period: BillingPeriod): string {
  switch (period) {
    case 'mois':
      return '/ mois';
    case 'jour':
      return '/ jour';
    case 'nuit':
      return '/ nuit';
    case 'a_confirmer':
      return 'Période à confirmer';
    default:
      return '';
  }
}

export function formatPropertyStatus(status: PropertyStatus): string {
  switch (status) {
    case 'disponible':
      return 'Disponible';
    case 'reserve':
      return 'Réservé';
    case 'loue':
      return 'Loué';
    case 'vendu':
      return 'Vendu';
    case 'archive':
      return 'Archivé';
    default:
      return 'Brouillon';
  }
}

export function buildWhatsAppUrl(message: string): string {
  return `${SITE_CONFIG.whatsappBase}?text=${encodeURIComponent(message)}`;
}

export function buildPropertyWhatsAppUrl(property: PropertyRecord): string {
  const url =
    typeof window !== 'undefined'
      ? `${window.location.origin}/biens/${property.slug}`
      : `${SITE_CONFIG.referenceUrl}biens/${property.slug}`;
  const msg = `Bonjour CODECIS, je suis intéressé(e) par le bien ${property.title}, référence ${property.reference}. Je souhaiterais obtenir davantage d'informations et connaître les possibilités de visite. Lien : ${url}`;
  return buildWhatsAppUrl(msg);
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function exportPropertiesToCsv(properties: PropertyRecord[]): string {
  const headers = [
    'reference',
    'title',
    'transactionType',
    'category',
    'price',
    'currency',
    'billingPeriod',
    'city',
    'neighborhood',
    'surface',
    'rooms',
    'bedrooms',
    'bathrooms',
    'furnished',
    'status',
    'featured',
  ];
  const escapeCell = (v: unknown) => {
    const str = String(v ?? '');
    if (/[",\n;]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = properties.map((p) =>
    [
      p.reference,
      p.title,
      p.transactionType,
      p.category,
      p.price,
      p.currency,
      p.billingPeriod,
      p.city,
      p.neighborhood,
      p.surface ?? '',
      p.rooms ?? '',
      p.bedrooms ?? '',
      p.bathrooms ?? '',
      p.furnished ?? '',
      p.status,
      p.featured,
    ]
      .map(escapeCell)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function getUtmSource(): string {
  if (typeof window === 'undefined') return 'Site internet';
  const params = new URLSearchParams(window.location.search);
  return params.get('utm_source') || 'Site internet';
}

export function safeImageUrl(url?: string): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('/') || url.startsWith('https://') || url.startsWith('data:image/')) {
    return url;
  }
  return undefined;
}

export function formatVirtualPlatform(platform?: VirtualPlatform): string {
  switch (platform) {
    case 'google_meet':
      return 'Google Meet';
    case 'zoom':
      return 'Zoom';
    case 'whatsapp_video':
    default:
      return 'WhatsApp Vidéo';
  }
}

export function formatAppointmentStatus(status: AppointmentStatus): string {
  switch (status) {
    case 'confirme':
      return 'Confirmé';
    case 'replanifie':
      return 'Replanifié';
    case 'effectue':
      return 'Effectué';
    case 'annule':
      return 'Annulé';
    default:
      return 'En attente';
  }
}

export function formatAppointmentDateFr(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function buildAppointmentWhatsAppUrl(apt: AppointmentRecord): string {
  const modeLabel =
    apt.visitMode === 'virtuelle'
      ? `Visite virtuelle (${formatVirtualPlatform(apt.virtualPlatform)})`
      : `Visite physique (${apt.agencyCity})`;
  const propLabel = apt.propertyRef
    ? ` pour le bien ${apt.propertyTitle ?? ''} (Réf. ${apt.propertyRef})`
    : ` (conseil / découverte)`;
  const msg = `Bonjour CODECIS Immobilier, je souhaite confirmer ma demande de rendez-vous ${apt.bookingCode} : ${modeLabel}${propLabel}, le ${formatAppointmentDateFr(apt.date)} à ${apt.timeSlot} (WAT). Nom : ${apt.fullName}. Téléphone : ${apt.phone}.`;
  return buildWhatsAppUrl(msg);
}

export function downloadAppointmentIcs(apt: AppointmentRecord): void {
  const [y, m, d] = apt.date.split('-').map(Number);
  const [hh, mm] = apt.timeSlot.split(':').map(Number);
  if (!y || !m || !d) return;

  // Africa/Douala is permanently UTC+1 (no DST)
  const startUtc = new Date(Date.UTC(y, m - 1, d, (hh || 10) - 1, mm || 0, 0));
  const endUtc = new Date(startUtc.getTime() + 45 * 60 * 1000);
  const fmt = (dt: Date) => dt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const escapeIcs = (str: string) =>
    str.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const modeLabel =
    apt.visitMode === 'virtuelle'
      ? `Visite virtuelle — ${formatVirtualPlatform(apt.virtualPlatform)}`
      : `Visite physique — ${apt.agencyCity}`;
  const summary = apt.propertyRef
    ? `CODECIS : ${modeLabel} (${apt.propertyRef})`
    : `CODECIS : ${modeLabel}`;
  const agency = SITE_CONFIG.agencies.find((a) => a.city === apt.agencyCity);
  const location =
    apt.visitMode === 'virtuelle'
      ? formatVirtualPlatform(apt.virtualPlatform)
      : agency?.address || `${apt.agencyCity}, Cameroun`;
  const description = [
    `Référence : ${apt.bookingCode}`,
    apt.propertyTitle ? `Bien : ${apt.propertyTitle} (${apt.propertyRef})` : 'Entretien conseil immobilier',
    `Mode : ${modeLabel}`,
    `Contact : ${apt.fullName} — ${apt.phone}`,
    apt.notes ? `Notes : ${apt.notes}` : '',
    'Demande enregistrée via le site CODECIS Immobilier (en attente de confirmation définitive par un conseiller).',
  ]
    .filter(Boolean)
    .join('\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CODECIS Immobilier//Rendez-vous//FR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${apt.bookingCode}@codecis.com`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(startUtc)}`,
    `DTEND:${fmt(endUtc)}`,
    `SUMMARY:${escapeIcs(summary)}`,
    `LOCATION:${escapeIcs(location)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${apt.bookingCode.toLowerCase()}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

