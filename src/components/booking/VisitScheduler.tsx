import { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  RotateCcw,
  Video,
} from 'lucide-react';
import { z } from 'zod';
import { SITE_CONFIG } from '../../config/site';
import { dataService } from '../../services/dataService';
import {
  buildAppointmentWhatsAppUrl,
  downloadAppointmentIcs,
  formatAppointmentDateFr,
  formatVirtualPlatform,
  getUtmSource,
} from '../../lib/format';
import type {
  AppointmentRecord,
  PropertyRecord,
  VirtualPlatform,
  VisitMode,
} from '../../types';

const TIME_SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

const PLATFORMS: { id: VirtualPlatform; label: string; hint: string }[] = [
  { id: 'whatsapp_video', label: 'WhatsApp Vidéo', hint: 'Rapide sur mobile' },
  { id: 'google_meet', label: 'Google Meet', hint: 'Lien envoyé' },
  { id: 'zoom', label: 'Zoom', hint: 'Idéal diaspora' },
];

const bookingSchema = z.object({
  date: z.string().min(8, 'Veuillez choisir une date de visite.'),
  timeSlot: z.string().min(4, 'Veuillez sélectionner un créneau horaire.'),
  fullName: z.string().min(2, 'Veuillez indiquer votre nom complet.'),
  phone: z.string().min(8, 'Veuillez indiquer un numéro de téléphone ou WhatsApp valide.'),
  email: z.string().email('Adresse e-mail invalide.').optional().or(z.literal('')),
});

function buildUpcomingDays(count = 14): { iso: string; dayShort: string; dayNum: string; monthShort: string }[] {
  const days: { iso: string; dayShort: string; dayNum: string; monthShort: string }[] = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1); // Start tomorrow

  const dayFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' });
  const monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'short' });

  while (days.length < count) {
    // Agencies are closed on Sundays
    if (cursor.getDay() !== 0) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      days.push({
        iso: `${y}-${m}-${d}`,
        dayShort: dayFmt.format(cursor).replace('.', ''),
        dayNum: d,
        monthShort: monthFmt.format(cursor).replace('.', ''),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

interface VisitSchedulerProps {
  /** Pre-selected property when rendered on a property detail page */
  lockedProperty?: PropertyRecord;
  /** Optional initial property ID when rendered on /rendez-vous?bien=... */
  initialPropertyId?: string;
  /** Compact variant for sticky property sidebar */
  compact?: boolean;
  /** Initial visit mode */
  initialMode?: VisitMode;
  onBooked?: (appointment: AppointmentRecord) => void;
}

export function VisitScheduler({
  lockedProperty,
  initialPropertyId,
  compact = false,
  initialMode = 'physique',
  onBooked,
}: VisitSchedulerProps) {
  const availableProperties = useMemo(
    () =>
      dataService
        .getProperties()
        .filter((p) => p.status === 'disponible' || p.status === 'reserve'),
    []
  );

  const upcomingDays = useMemo(() => buildUpcomingDays(compact ? 10 : 14), [compact]);

  const initialSelectedProp = lockedProperty
    ? lockedProperty.id
    : initialPropertyId && availableProperties.some((p) => p.id === initialPropertyId)
      ? initialPropertyId
      : '';

  const [visitMode, setVisitMode] = useState<VisitMode>(initialMode);
  const [virtualPlatform, setVirtualPlatform] = useState<VirtualPlatform>('whatsapp_video');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(initialSelectedProp);
  const [agencyCity, setAgencyCity] = useState<string>(
    lockedProperty?.city ||
      availableProperties.find((p) => p.id === initialSelectedProp)?.city ||
      'Yaoundé'
  );
  const [selectedDate, setSelectedDate] = useState<string>(upcomingDays[0]?.iso || '');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);
  const [confirmed, setConfirmed] = useState<AppointmentRecord | null>(null);

  const activeProperty =
    lockedProperty || availableProperties.find((p) => p.id === selectedPropertyId);

  const effectiveCity = activeProperty?.city || agencyCity;

  const bookedSlots = useMemo(() => {
    void refreshTick;
    if (!selectedDate) return new Set<string>();
    const set = new Set<string>();
    TIME_SLOTS.forEach((slot) => {
      if (dataService.isSlotBooked(selectedDate, slot, effectiveCity, activeProperty?.reference)) {
        set.add(slot);
      }
    });
    return set;
  }, [selectedDate, effectiveCity, activeProperty?.reference, refreshTick]);

  const handlePropertyChange = (id: string) => {
    setSelectedPropertyId(id);
    setSelectedSlot('');
    const prop = availableProperties.find((p) => p.id === id);
    if (prop) {
      setAgencyCity(prop.city);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = bookingSchema.safeParse({
      date: selectedDate,
      timeSlot: selectedSlot,
      fullName,
      phone,
      email,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Veuillez vérifier vos informations.');
      return;
    }
    if (bookedSlots.has(selectedSlot)) {
      setError('Ce créneau vient d’être réservé. Veuillez en choisir un autre.');
      return;
    }
    if (!consent) {
      setError('Veuillez accepter le traitement de vos coordonnées pour confirmer la demande.');
      return;
    }

    setError('');
    const created = dataService.addAppointment({
      visitMode,
      virtualPlatform: visitMode === 'virtuelle' ? virtualPlatform : undefined,
      propertyId: activeProperty?.id,
      propertyRef: activeProperty?.reference,
      propertyTitle: activeProperty?.title,
      agencyCity: effectiveCity,
      date: selectedDate,
      timeSlot: selectedSlot,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    // Sync a corresponding lead into CRM queue so both Admin views remain consistent
    dataService.addLead({
      type: 'visite',
      fullName: created.fullName,
      phone: created.phone,
      email: created.email,
      propertyRef: created.propertyRef,
      propertyTitle: created.propertyTitle,
      preferredDate: `${created.date} ${created.timeSlot}`,
      message: `${
        visitMode === 'virtuelle'
          ? `Visite virtuelle (${formatVirtualPlatform(virtualPlatform)})`
          : `Visite physique (${effectiveCity})`
      } — Réf. ${created.bookingCode}.${created.notes ? ` ${created.notes}` : ''}`,
      source: 'Site internet',
      utmSource: getUtmSource(),
    });

    dataService.trackEvent('appointment_booked', {
      visitMode,
      city: effectiveCity,
      propertyRef: activeProperty?.reference || 'general',
    });

    setConfirmed(created);
    setRefreshTick((n) => n + 1);
    onBooked?.(created);
  };

  if (confirmed) {
    return (
      <div className="border border-[#C4A474] bg-white p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#102C29] text-[#C4A474]">
            <Check className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#9A7C4F]">
              Demande enregistrée (mode démo)
            </div>
            <h3 className="mt-1 font-display text-[26px] leading-tight font-medium text-[#102C29]">
              Rendez-vous {confirmed.bookingCode}
            </h3>
          </div>
        </div>

        <dl className="mt-5 divide-y divide-[#EAE5DC] border-y border-[#EAE5DC] text-[13px]">
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-[#565C60]">Format</dt>
            <dd className="font-medium text-[#171A1D] text-right">
              {confirmed.visitMode === 'virtuelle'
                ? `Visite virtuelle · ${formatVirtualPlatform(confirmed.virtualPlatform)}`
                : `Visite physique · ${confirmed.agencyCity}`}
            </dd>
          </div>
          {confirmed.propertyTitle && (
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#565C60]">Bien</dt>
              <dd className="font-medium text-[#171A1D] text-right">
                {confirmed.propertyTitle} ({confirmed.propertyRef})
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-[#565C60]">Date &amp; heure</dt>
            <dd className="font-medium text-[#102C29] text-right capitalize tabular-nums">
              {formatAppointmentDateFr(confirmed.date)} à {confirmed.timeSlot} (WAT)
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-[12px] leading-relaxed text-[#565C60]">
          Ce créneau est enregistré localement dans l’espace <code className="font-mono text-[#102C29]">/admin</code>.
          Pour confirmer immédiatement votre visite auprès d’un conseiller, envoyez le récapitulatif
          sur WhatsApp ou ajoutez l’événement à votre agenda.
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <a
            href={buildAppointmentWhatsAppUrl(confirmed)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#102C29] px-4 py-3 text-[13px] font-semibold text-white hover:bg-[#173B37] transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-[#C4A474]" />
            <span>Confirmer sur WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => downloadAppointmentIcs(confirmed)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] border border-[#102C29] px-4 py-2.5 text-[13px] font-semibold text-[#102C29] hover:bg-[#F6F4EF] transition-colors cursor-pointer"
          >
            <CalendarPlus className="h-4 w-4" />
            <span>Ajouter à mon agenda (.ics)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setConfirmed(null);
              setSelectedSlot('');
              setNotes('');
            }}
            className="mt-1 inline-flex w-full items-center justify-center gap-1.5 py-2 text-[12px] text-[#565C60] hover:text-[#102C29] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Planifier une autre visite</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* 1. Visit mode switcher: Physique vs Virtuelle */}
      <div>
        <div className="text-[11px] font-mono uppercase tracking-[0.05em] text-[#565C60] mb-2">
          1. Format de visite
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setVisitMode('physique')}
            className={`flex flex-col items-start gap-1 rounded-[2px] border p-3 text-left transition-colors cursor-pointer ${
              visitMode === 'physique'
                ? 'border-[#102C29] bg-[#102C29] text-white'
                : 'border-[#DDD8CE] bg-white text-[#171A1D] hover:border-[#102C29]'
            }`}
          >
            <Building2
              className={`h-4 w-4 ${visitMode === 'physique' ? 'text-[#C4A474]' : 'text-[#9A7C4F]'}`}
            />
            <span className="text-[13px] font-semibold leading-tight">Visite physique</span>
            <span
              className={`text-[11px] ${
                visitMode === 'physique' ? 'text-[#C9D3D1]' : 'text-[#565C60]'
              }`}
            >
              Accompagnée sur place
            </span>
          </button>

          <button
            type="button"
            onClick={() => setVisitMode('virtuelle')}
            className={`flex flex-col items-start gap-1 rounded-[2px] border p-3 text-left transition-colors cursor-pointer ${
              visitMode === 'virtuelle'
                ? 'border-[#102C29] bg-[#102C29] text-white'
                : 'border-[#DDD8CE] bg-white text-[#171A1D] hover:border-[#102C29]'
            }`}
          >
            <Video
              className={`h-4 w-4 ${visitMode === 'virtuelle' ? 'text-[#C4A474]' : 'text-[#9A7C4F]'}`}
            />
            <span className="text-[13px] font-semibold leading-tight">Visite virtuelle</span>
            <span
              className={`text-[11px] ${
                visitMode === 'virtuelle' ? 'text-[#C9D3D1]' : 'text-[#565C60]'
              }`}
            >
              En direct à distance
            </span>
          </button>
        </div>

        {/* Virtual platform choices */}
        {visitMode === 'virtuelle' && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setVirtualPlatform(p.id)}
                className={`rounded-[2px] border px-2 py-2 text-center transition-colors cursor-pointer ${
                  virtualPlatform === p.id
                    ? 'border-[#C4A474] bg-[#C4A474]/20 text-[#102C29] font-semibold'
                    : 'border-[#DDD8CE] bg-white text-[#565C60] hover:border-[#102C29]'
                }`}
              >
                <div className="text-[11px] sm:text-[12px] leading-tight">{p.label}</div>
                {!compact && (
                  <div className="mt-0.5 text-[10px] text-[#7A8185]">{p.hint}</div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2. Property & City (when not locked) */}
      {!lockedProperty && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="vs-property"
              className="block text-[11px] font-mono uppercase tracking-[0.05em] text-[#565C60] mb-1.5"
            >
              Bien concerné
            </label>
            <select
              id="vs-property"
              value={selectedPropertyId}
              onChange={(e) => handlePropertyChange(e.target.value)}
              className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2.5 text-[13px] text-[#171A1D]"
            >
              <option value="">Conseil général / Visite d’agence</option>
              {availableProperties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.reference} — {p.title} ({p.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="vs-city"
              className="block text-[11px] font-mono uppercase tracking-[0.05em] text-[#565C60] mb-1.5"
            >
              Ville / Agence
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9A7C4F]" />
              <select
                id="vs-city"
                value={effectiveCity}
                disabled={Boolean(activeProperty)}
                onChange={(e) => {
                  setAgencyCity(e.target.value);
                  setSelectedSlot('');
                }}
                className="w-full rounded-[2px] border border-[#DDD8CE] bg-white pl-8 pr-3 py-2.5 text-[13px] text-[#171A1D] disabled:bg-[#EDE9E0] disabled:text-[#565C60]"
              >
                {SITE_CONFIG.zones.map((z) => (
                  <option key={z.city} value={z.city}>
                    {z.city}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* 3. Date picker (horizontal swipe on mobile, crisp tiles) */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.05em] text-[#565C60]">
            <Calendar className="h-3.5 w-3.5 text-[#9A7C4F]" />
            <span>2. Date souhaitée</span>
          </span>
          <span className="text-[10px] font-mono text-[#7A8185]">Lun–Sam</span>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {upcomingDays.map((day) => {
            const active = selectedDate === day.iso;
            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => {
                  setSelectedDate(day.iso);
                  setSelectedSlot('');
                }}
                className={`min-w-[58px] shrink-0 rounded-[2px] border px-2 py-2.5 text-center transition-colors cursor-pointer ${
                  active
                    ? 'border-[#102C29] bg-[#102C29] text-white'
                    : 'border-[#DDD8CE] bg-white text-[#171A1D] hover:border-[#C4A474]'
                }`}
              >
                <div
                  className={`text-[10px] uppercase ${
                    active ? 'text-[#C4A474]' : 'text-[#7A8185]'
                  }`}
                >
                  {day.dayShort}
                </div>
                <div className="mt-0.5 font-mono text-[16px] font-medium tabular-nums">
                  {day.dayNum}
                </div>
                <div
                  className={`text-[10px] capitalize ${
                    active ? 'text-[#DCE2E0]' : 'text-[#565C60]'
                  }`}
                >
                  {day.monthShort}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Time slot picker */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.05em] text-[#565C60]">
            <Clock className="h-3.5 w-3.5 text-[#9A7C4F]" />
            <span>3. Créneau horaire</span>
          </span>
          <span className="text-[10px] font-mono text-[#7A8185]">Heure Cameroun (WAT)</span>
        </div>

        <div className={`grid ${compact ? 'grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'} gap-2`}>
          {TIME_SLOTS.map((slot) => {
            const booked = bookedSlots.has(slot);
            const active = selectedSlot === slot;
            return (
              <button
                key={slot}
                type="button"
                disabled={booked}
                onClick={() => setSelectedSlot(slot)}
                className={`rounded-[2px] border py-2.5 px-2 font-mono text-[12px] tabular-nums transition-colors ${
                  booked
                    ? 'border-[#E5E0D6] bg-[#F1EEE7] text-[#A0A6AA] line-through cursor-not-allowed'
                    : active
                      ? 'border-[#C4A474] bg-[#C4A474] text-[#102C29] font-semibold cursor-pointer'
                      : 'border-[#DDD8CE] bg-white text-[#171A1D] hover:border-[#102C29] cursor-pointer'
                }`}
                title={booked ? 'Créneau déjà réservé' : `Choisir ${slot}`}
              >
                {slot}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Contact details */}
      <div className="space-y-3">
        <div className="text-[11px] font-mono uppercase tracking-[0.05em] text-[#565C60]">
          4. Vos coordonnées
        </div>

        <div className={compact ? 'space-y-2.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
          <input
            type="text"
            placeholder="Nom complet *"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2.5 text-[13px] text-[#171A1D]"
          />
          <input
            type="tel"
            placeholder="Téléphone / WhatsApp *"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2.5 text-[13px] text-[#171A1D]"
          />
        </div>

        <input
          type="email"
          placeholder={visitMode === 'virtuelle' ? 'E-mail (recommandé pour le lien visio)' : 'Adresse e-mail'}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2.5 text-[13px] text-[#171A1D]"
        />

        <textarea
          rows={compact ? 2 : 3}
          placeholder="Précisions (points à vérifier, fuseau horaire si depuis la diaspora, etc.)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2.5 text-[13px] text-[#171A1D] resize-none"
        />

        <label className="flex items-start gap-2.5 text-[12px] leading-snug text-[#4E5458] cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 accent-[#102C29]"
          />
          <span>
            J’accepte que mes coordonnées soient utilisées par CODECIS pour confirmer ce rendez-vous.
          </span>
        </label>
      </div>

      {error && (
        <p role="alert" className="text-[12px] font-medium text-[#9A342D]">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="w-full rounded-[2px] bg-[#C4A474] py-3.5 px-4 text-[13px] font-semibold text-[#102C29] hover:bg-[#d2b587] transition-colors cursor-pointer"
      >
        {visitMode === 'virtuelle'
          ? 'Réserver la visite virtuelle'
          : 'Réserver la visite physique'}
      </button>

      <p className="text-[11px] leading-relaxed text-[#7A8185]">
        Mode démo local : la réservation est enregistrée dans <code className="font-mono">/admin</code>.
        Aucun e-mail ni SMS n’est envoyé sans connexion serveur Supabase/Resend.
      </p>
    </form>
  );
}
