import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { z } from 'zod';
import { SITE_CONFIG } from '../config/site';
import { buildWhatsAppUrl, getUtmSource } from '../lib/format';
import { dataService } from '../services/dataService';
import { PageMeta } from '../components/ui/PageMeta';

const contactSchema = z.object({
  fullName: z.string().min(2, 'Nom complet requis.'),
  phone: z.string().min(8, 'Téléphone requis.'),
  email: z.string().email('E-mail invalide.').optional().or(z.literal('')),
  subject: z.string().min(2, 'Objet requis.'),
  message: z.string().min(8, 'Merci de préciser votre demande.'),
});

const INTENT_MAP: Record<string, { service: string; subject: string }> = {
  visite: { service: 'Achat / Location', subject: 'Demande de visite' },
  information: { service: 'Achat / Location', subject: 'Demande d’informations' },
  estimation: { service: 'Expertise & estimation', subject: 'Demande d’estimation' },
  gestion: { service: 'Gestion locative', subject: 'Gestion locative' },
  confier: { service: 'Vente immobilière', subject: 'Confier un bien' },
  autre: { service: 'Achat / Location', subject: 'Autre demande' },
};

export default function ContactPage() {
  const [params] = useSearchParams();
  const intentParam = params.get('intent') || '';
  const refParam = params.get('ref') || '';
  const matchedProperty = refParam
    ? dataService.getProperties().find((p) => p.slug === refParam || p.reference === refParam)
    : undefined;
  const intentConfig = INTENT_MAP[intentParam];

  const initialService = params.get('service') || intentConfig?.service || 'Achat / Location';
  const initialSubject = matchedProperty
    ? `${intentConfig?.subject || 'Demande d’informations'} — ${matchedProperty.reference}`
    : intentConfig?.subject || '';
  const initialMessage = matchedProperty
    ? `Bonjour CODECIS, je souhaite obtenir des informations concernant le bien « ${matchedProperty.title} » (réf. ${matchedProperty.reference}).`
    : '';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [service, setService] = useState(initialService);
  const [message, setMessage] = useState(initialMessage);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // silent anti-spam trap
    const parsed = contactSchema.safeParse({ fullName, phone, email, subject, message });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Veuillez vérifier vos champs.');
      return;
    }
    if (!consent) {
      setError('Veuillez accepter le traitement de vos données.');
      return;
    }
    setError('');
    dataService.addLead({
      type: 'contact',
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      subject: subject.trim(),
      service,
      message: message.trim(),
      source: 'Site internet',
      utmSource: getUtmSource(),
    });
    dataService.trackEvent('contact_submitted', { service });
    setSubmitted(true);
  };

  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta
        title="Contact | CODECIS Immobilier"
        description="Contactez nos agences de Yaoundé (Mvog-Mbi) et Douala (Bonamoussadi) par téléphone, WhatsApp, e-mail ou rendez-vous."
      />

      <div className="bg-[#102C29] text-white py-14">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474]">
            Nos agences
          </div>
          <h1 className="mt-2 font-display text-[clamp(2.4rem,4vw,3.8rem)] leading-[1.05] font-medium">
            Parlons de votre prochain projet.
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-10 sm:py-16 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Offices */}
        <div className="lg:col-span-6 space-y-6">
          <div className="border border-[#C4A474] bg-[#102C29] p-6 sm:p-7 text-[#F6F4EF]">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#C4A474]" />
              <div>
                <h2 className="font-display text-[26px] leading-tight font-medium text-white">
                  Planifier une visite physique ou virtuelle
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#C9D3D1]">
                  Réservez un créneau en ligne pour visiter un bien sur place ou en direct via
                  WhatsApp Vidéo, Google Meet ou Zoom.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    to="/rendez-vous"
                    className="rounded-[2px] bg-[#C4A474] px-4 py-2 text-[12px] font-semibold text-[#102C29] hover:bg-[#d2b587] transition-colors"
                  >
                    Choisir un créneau
                  </Link>
                  <Link
                    to="/rendez-vous?mode=virtuelle"
                    className="rounded-[2px] border border-[#C4A474] px-4 py-2 text-[12px] font-semibold text-[#C4A474] hover:bg-[#C4A474] hover:text-[#102C29] transition-colors"
                  >
                    Visite virtuelle
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {SITE_CONFIG.agencies.map((agency) => (
            <div key={agency.id} className="border border-[#DDD8CE] bg-white p-7">
              <h2 className="font-display text-[30px] font-medium text-[#102C29]">
                {agency.label}
              </h2>
              <div className="mt-4 space-y-3 text-[14px] text-[#3B4044]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#9A7C4F]" />
                  <span>{agency.address}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-1 h-4 w-4 shrink-0 text-[#9A7C4F]" />
                  <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[13px] tabular-nums">
                    {agency.phones.map((p) => (
                      <a key={p} href={`tel:${p.replace(/\s+/g, '')}`} className="hover:text-[#9A7C4F]">
                        {p}
                      </a>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#9A7C4F]" />
                  <a href={`mailto:${agency.email}`} className="hover:text-[#102C29]">
                    {agency.email}
                  </a>
                </div>
                <div className="flex items-center gap-3 text-[#565C60]">
                  <Clock className="h-4 w-4 shrink-0 text-[#9A7C4F]" />
                  <span>{agency.hours}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`tel:${agency.phones[0].replace(/\s+/g, '')}`}
                  className="rounded-[2px] bg-[#102C29] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#173B37]"
                >
                  Appeler
                </a>
                <a
                  href={buildWhatsAppUrl(`Bonjour CODECIS (${agency.city}), je souhaite prendre contact avec votre agence.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#102C29] px-4 py-2 text-[12px] font-semibold text-[#102C29]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#9A7C4F]" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={agency.mapsQuery}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#DDD8CE] px-4 py-2 text-[12px] text-[#565C60] hover:text-[#102C29]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Itinéraire</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="lg:col-span-6">
          <div className="border border-[#DDD8CE] bg-[#EDE9E0] p-7 sm:p-9">
            <h2 className="font-display text-[32px] font-medium text-[#102C29]">
              Envoyer un message
            </h2>
            <p className="mt-1 text-[13px] text-[#565C60]">
              Mode démonstration : la soumission est conservée dans l’interface d’administration locale. Utilisez WhatsApp ou le téléphone pour joindre directement l’agence.
            </p>

            {submitted ? (
              <div className="mt-6 border border-[#C4A474] bg-white p-6">
                <h3 className="font-display text-[24px] font-medium text-[#102C29]">
                  Message enregistré (mode démo)
                </h3>
                <p className="mt-2 text-[14px] text-[#565C60]">
                  Merci {fullName}. Aucun e-mail serveur n’est envoyé tant que Supabase/Resend ne sont pas configurés.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <input
                  type="text"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Nom complet *"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3.5 py-2.5 text-[14px]"
                  />
                  <input
                    type="tel"
                    placeholder="Téléphone / WhatsApp *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3.5 py-2.5 text-[14px]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="email"
                    placeholder="E-mail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3.5 py-2.5 text-[14px]"
                  />
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3.5 py-2.5 text-[14px]"
                  >
                    <option>Achat / Location</option>
                    <option>Vente immobilière</option>
                    <option>Gestion locative</option>
                    <option>Expertise &amp; estimation</option>
                    <option>Lotissement &amp; foncier</option>
                    <option>Architecture &amp; rénovation</option>
                    <option>Location automobile</option>
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Objet *"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3.5 py-2.5 text-[14px]"
                />
                <textarea
                  rows={4}
                  placeholder="Votre message *"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3.5 py-2.5 text-[14px] resize-none"
                />
                <label className="flex items-start gap-2.5 text-[13px] text-[#4E5458] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 accent-[#102C29]"
                  />
                  <span>J’accepte que mes coordonnées soient utilisées pour répondre à ma demande.</span>
                </label>
                {error && <p className="text-[13px] font-medium text-[#9A342D]">{error}</p>}
                <button
                  type="submit"
                  className="w-full rounded-[2px] bg-[#102C29] py-3.5 text-[13px] font-semibold text-white hover:bg-[#173B37] cursor-pointer"
                >
                  Envoyer le message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
