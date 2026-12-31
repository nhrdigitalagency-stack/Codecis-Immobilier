import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Calendar,
  Check,
  ChevronRight,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Scale,
  Share2,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { dataService } from '../services/dataService';
import {
  buildPropertyWhatsAppUrl,
  formatBillingPeriod,
  formatFCFA,
  formatPropertyStatus,
  safeImageUrl,
} from '../lib/format';
import { useUserLists } from '../hooks/useUserLists';
import { PageMeta } from '../components/ui/PageMeta';
import { ArchitecturalBlueprint } from '../components/ui/ArchitecturalBlueprint';
import { PropertyCard } from '../components/properties/PropertyCard';
import { VisitScheduler } from '../components/booking/VisitScheduler';

export default function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { isFavorite, toggleFavorite, isCompared, toggleCompare, notify } = useUserLists();

  const properties = dataService.getProperties();
  const property = properties.find((p) => p.slug === slug);

  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (property) {
      dataService.trackEvent('property_view', { ref: property.reference, city: property.city });
    }
  }, [slug, property]);

  if (!property) {
    return (
      <div className="pt-[74px] min-h-[70vh] flex flex-col items-center justify-center px-6 text-center bg-[#F6F4EF]">
        <PageMeta title="Bien introuvable | CODECIS Immobilier" description="Annonce introuvable." noIndex />
        <h1 className="font-display text-[42px] text-[#102C29]">Bien introuvable</h1>
        <p className="mt-3 text-[14px] text-[#565C60]">
          Cette référence n’est plus disponible ou l’adresse a été modifiée.
        </p>
        <Link
          to="/biens"
          className="mt-6 rounded-[2px] bg-[#102C29] px-6 py-3 text-[13px] font-semibold text-white"
        >
          Retour au catalogue
        </Link>
      </div>
    );
  }

  const fav = isFavorite(property.id);
  const cmp = isCompared(property.id);
  const imgSrc = safeImageUrl(property.imageUrl);
  const billing = formatBillingPeriod(property.billingPeriod);
  const similar = properties
    .filter((p) => p.id !== property.id && p.status !== 'archive' && (p.city === property.city || p.category === property.category))
    .slice(0, 3);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    dataService.trackEvent('property_shared', { ref: property.reference });
    notify('Lien du bien copié dans le presse-papiers.');
  };

  const pageUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/biens/${property.slug}`
      : `${SITE_CONFIG.referenceUrl}biens/${property.slug}`;

  const aboutData: Record<string, unknown> = {
    '@type': 'Accommodation',
    name: property.title,
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.city,
      addressRegion: property.neighborhood,
      addressCountry: 'CM',
    },
  };
  if (property.surface !== null && property.surface > 0) {
    aboutData.floorSize = {
      '@type': 'QuantitativeValue',
      value: property.surface,
      unitCode: 'MTK',
    };
  }
  if (property.rooms !== null && property.rooms > 0) aboutData.numberOfRooms = property.rooms;
  if (property.bedrooms !== null && property.bedrooms > 0) aboutData.numberOfBedrooms = property.bedrooms;

  const listingJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    url: pageUrl,
    description: property.description.slice(0, 155),
    ...(imgSrc ? { image: [imgSrc.startsWith('http') ? imgSrc : `${SITE_CONFIG.referenceUrl.replace(/\/$/, '')}${imgSrc}`] } : {}),
    about: aboutData,
    ...(property.price > 0
      ? {
          offers: {
            '@type': 'Offer',
            price: property.price,
            priceCurrency: 'XAF',
            url: pageUrl,
          },
        }
      : {}),
  };

  const breadcrumbJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_CONFIG.referenceUrl },
      {
        '@type': 'ListItem',
        position: 2,
        name: property.transactionType === 'vente' ? 'Vente' : 'Location',
        item: `${SITE_CONFIG.referenceUrl}biens?transaction=${property.transactionType}`,
      },
      { '@type': 'ListItem', position: 3, name: property.title, item: pageUrl },
    ],
  };

  return (
    <div className="pt-[74px] pb-24 lg:pb-16 bg-[#F6F4EF] min-h-screen">
      <PageMeta
        title={`${property.title} | CODECIS Immobilier`}
        description={`${property.category} à ${property.city} (${property.reference}) — ${formatFCFA(property.price)}.`}
        jsonLd={[listingJsonLd, breadcrumbJsonLd]}
      />

      {/* Breadcrumb */}
      <div className="border-b border-[#DDD8CE] bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center gap-2 px-4 sm:px-6 py-3.5 text-[12px] text-[#565C60] lg:px-10 overflow-x-auto no-scrollbar">
          <Link to="/" className="hover:text-[#102C29] whitespace-nowrap">Accueil</Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <Link to="/biens" className="hover:text-[#102C29] whitespace-nowrap">Nos biens</Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate text-[#102C29] font-medium">{property.reference}</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8 sm:py-10 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left main column */}
          <div className="lg:col-span-8">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#565C60]">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#102C29]">
                  {property.transactionType === 'vente' ? 'Vente' : 'Location'}
                </span>
                <span>·</span>
                <span>{formatPropertyStatus(property.status)}</span>
                <span>·</span>
                <span className="font-mono">{property.reference}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(property.id, property.title)}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-[12px] cursor-pointer ${
                    fav
                      ? 'border-[#C4A474] bg-[#102C29] text-[#C4A474]'
                      : 'border-[#DDD8CE] bg-white text-[#171A1D]'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} />
                  <span>{fav ? 'Enregistré' : 'Favori'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(property.id, property.title)}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-[12px] cursor-pointer ${
                    cmp
                      ? 'border-[#C4A474] bg-[#C4A474] text-[#102C29]'
                      : 'border-[#DDD8CE] bg-white text-[#171A1D]'
                  }`}
                >
                  <Scale className="h-3.5 w-3.5" />
                  <span>{cmp ? 'Comparé' : 'Comparer'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-1.5 text-[12px] text-[#171A1D] cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Partager</span>
                </button>
              </div>
            </div>

            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3.5rem)] leading-[1.06] font-medium text-[#171A1D]">
              {property.title}
            </h1>

            <div className="mt-2 flex items-center gap-2 text-[14px] text-[#565C60]">
              <MapPin className="h-4 w-4 text-[#9A7C4F]" />
              <span>
                {property.city}
                {property.neighborhood ? ` — ${property.neighborhood}` : ''}
              </span>
            </div>

            {/* Gallery / Lightbox trigger */}
            <div className="mt-6 overflow-hidden border border-[#DDD8CE] bg-[#102C29] aspect-[16/10] relative">
              {imgSrc ? (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="block h-full w-full cursor-zoom-in text-left"
                  aria-label="Agrandir le visuel"
                >
                  <img
                    src={imgSrc}
                    alt={property.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ) : (
                <ArchitecturalBlueprint
                  variant={property.blueprintVariant}
                  reference={property.reference}
                  city={property.city}
                />
              )}
            </div>

            {/* Honest migration notice */}
            <div className="mt-4 border border-[#DDD8CE] bg-[#EDE9E0] p-4 text-[13px] text-[#4E5458]">
              <strong className="text-[#102C29]">Note de transparence :</strong>{' '}
              {property.verificationNote}
              {property.isIllustrationImage && imgSrc
                ? ' Le visuel affiché est une illustration architecturale non contractuelle.'
                : ''}
            </div>

            {/* Technical specs */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 border-y border-[#DDD8CE] py-5 gap-4">
              <div>
                <div className="text-[11px] font-mono text-[#7A8185]">Catégorie</div>
                <div className="mt-1 text-[14px] font-semibold text-[#171A1D]">
                  {property.category}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-[#7A8185]">Surface</div>
                <div className="mt-1 text-[14px] font-semibold text-[#171A1D] tabular-nums">
                  {property.surface !== null ? `${property.surface} m²` : 'À confirmer'}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-[#7A8185]">Pièces / Chambres</div>
                <div className="mt-1 text-[14px] font-semibold text-[#171A1D] tabular-nums">
                  {property.bedrooms !== null
                    ? `${property.bedrooms} ch.`
                    : property.rooms !== null
                      ? `${property.rooms} pièces`
                      : 'À confirmer'}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-[#7A8185]">Ameublement</div>
                <div className="mt-1 text-[14px] font-semibold text-[#171A1D]">
                  {property.furnished === true
                    ? 'Meublé'
                    : property.furnished === false
                      ? 'Non meublé'
                      : 'À confirmer'}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mt-8">
              <h2 className="font-display text-[28px] font-medium text-[#171A1D]">
                Présentation du bien
              </h2>
              <p className="mt-3 text-[15px] leading-[1.72] text-[#3B4044]">
                {property.description}
              </p>
            </div>

            {/* Features */}
            <div className="mt-8">
              <h2 className="font-display text-[28px] font-medium text-[#171A1D]">
                Éléments vérifiés du dossier
              </h2>
              <ul className="mt-4 divide-y divide-[#EAE5DC] border-y border-[#EAE5DC]">
                {property.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 py-3 text-[14px] text-[#3B4044]">
                    <Check className="h-4 w-4 text-[#9A7C4F] shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right sticky contact panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div className="border border-[#DDD8CE] bg-white p-6">
              <div className="text-[11px] font-mono text-[#7A8185]">Prix affiché</div>
              <div className="mt-1 font-mono text-[26px] font-medium tabular-nums text-[#102C29]">
                {formatFCFA(property.price)}
              </div>
              {billing && <div className="text-[12px] text-[#8A6D42] mt-0.5">{billing}</div>}

              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={buildPropertyWhatsAppUrl(property)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => dataService.trackEvent('whatsapp_click', { ref: property.reference })}
                  className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#102C29] px-4 py-3 text-[13px] font-semibold text-white hover:bg-[#173B37] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#C4A474]" />
                  <span>Contacter sur WhatsApp</span>
                </a>
                <a
                  href={`tel:${SITE_CONFIG.phones.primary.replace(/\s+/g, '')}`}
                  onClick={() => dataService.trackEvent('phone_click', { ref: property.reference })}
                  className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#102C29] px-4 py-3 text-[13px] font-semibold text-[#102C29] hover:bg-[#F6F4EF] transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  <span>{SITE_CONFIG.phones.primary}</span>
                </a>
              </div>
            </div>

            {/* Online Visit Scheduler (physical or virtual) */}
            <div id="visite" className="scroll-mt-24 border border-[#DDD8CE] bg-[#EDE9E0] p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <h2 className="font-display text-[26px] leading-tight font-medium text-[#102C29]">
                  Planifier une visite
                </h2>
                <Link
                  to={`/rendez-vous?bien=${encodeURIComponent(property.id)}&mode=virtuelle`}
                  className="text-[11px] font-mono text-[#9A7C4F] hover:text-[#102C29] underline underline-offset-2"
                >
                  Plein écran
                </Link>
              </div>
              <VisitScheduler lockedProperty={property} compact />
            </div>
          </aside>
        </div>

        {/* Similar properties */}
        {similar.length > 0 && (
          <div className="mt-20 border-t border-[#DDD8CE] pt-14">
            <h2 className="font-display text-[32px] font-medium text-[#171A1D] mb-8">
              Biens similaires
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {similar.map((s) => (
                <PropertyCard key={s.id} property={s} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && imgSrc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F1D]/92 p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-5 right-5 h-10 w-10 inline-flex items-center justify-center border border-[#C4A474] text-white cursor-pointer"
            aria-label="Fermer l’aperçu"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={imgSrc}
            alt={property.title}
            className="max-h-[88vh] max-w-[92vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Mobile sticky action bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 grid grid-cols-3 items-center gap-2 border-t border-[#21403C] bg-[#102C29] px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <a
          href={`tel:${SITE_CONFIG.phones.primary.replace(/\s+/g, '')}`}
          className="inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-[#2C4E49] py-2.5 px-2 text-[12px] font-semibold text-[#F6F4EF]"
        >
          <Phone className="h-3.5 w-3.5 text-[#C4A474] shrink-0" />
          <span>Appeler</span>
        </a>
        <a
          href="#visite"
          className="inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-[#C4A474] py-2.5 px-2 text-[12px] font-semibold text-[#C4A474]"
        >
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span>Visite</span>
        </a>
        <a
          href={buildPropertyWhatsAppUrl(property)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-[2px] bg-[#C4A474] py-2.5 px-2 text-[12px] font-semibold text-[#102C29]"
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
