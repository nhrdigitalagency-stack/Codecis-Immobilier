import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Scale } from 'lucide-react';
import type { PropertyRecord } from '../../types';
import { formatBillingPeriod, formatFCFA, safeImageUrl } from '../../lib/format';
import { useI18n } from '../../i18n/I18nContext';
import { useUserLists } from '../../hooks/useUserLists';
import { ArchitecturalBlueprint } from '../ui/ArchitecturalBlueprint';

interface PropertyCardProps {
  property: PropertyRecord;
  layout?: 'grid' | 'list';
  className?: string;
}

export function PropertyCard({ property, layout = 'grid', className = '' }: PropertyCardProps) {
  const { t } = useI18n();
  const { isFavorite, toggleFavorite, isCompared, toggleCompare } = useUserLists();
  const [imgFailed, setImgFailed] = useState(false);

  const fav = isFavorite(property.id);
  const cmp = isCompared(property.id);
  const billing = formatBillingPeriod(property.billingPeriod);
  const imgSrc = safeImageUrl(property.imageUrl);

  const isList = layout === 'list';

  return (
    <article
      data-flip-id={property.id}
      className={`group border border-[#DDD8CE] bg-[#FFFFFF] transition-colors hover:border-[#C4A474] ${
        isList ? 'grid grid-cols-1 md:grid-cols-12' : 'flex flex-col'
      } ${className}`}
    >
      {/* Visual */}
      <Link
        to={`/biens/${property.slug}`}
        className={`relative block overflow-hidden bg-[#102C29] ${
          isList ? 'md:col-span-4 aspect-[4/3] md:aspect-auto' : 'aspect-[4/3] w-full'
        }`}
      >
        {imgSrc && !imgFailed ? (
          <>
            <img
              src={imgSrc}
              alt={`${property.title} — ${property.city}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            {property.isIllustrationImage && (
              <span className="sr-only">Illustration architecturale non contractuelle</span>
            )}
          </>
        ) : (
          <ArchitecturalBlueprint
            variant={property.blueprintVariant}
            reference={property.reference}
            city={property.city}
          />
        )}
      </Link>

      {/* Content */}
      <div className={`flex flex-1 flex-col p-5 lg:p-6 ${isList ? 'md:col-span-8' : ''}`}>
        {/* Clean unboxed metadata row (zero pill spam) */}
        <div className="flex items-center justify-between gap-3 text-[12px] text-[#565C60]">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="font-semibold text-[#102C29]">
              {property.transactionType === 'vente' ? t.common.sale : t.common.rent}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">
              {property.city}
              {property.neighborhood && property.neighborhood !== 'À confirmer'
                ? `, ${property.neighborhood}`
                : ''}
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#7A8185] shrink-0">
            {property.reference}
          </span>
        </div>

        <Link to={`/biens/${property.slug}`} className="mt-2 block">
          <h3 className="font-display text-[25px] leading-[1.14] font-medium text-[#171A1D] group-hover:text-[#102C29] transition-colors">
            {property.title}
          </h3>
        </Link>

        <p className="mt-2 text-[13px] leading-relaxed text-[#565C60] line-clamp-2">
          {property.description}
        </p>

        {/* Honest specs */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#565C60] tabular-nums">
          <span>{property.category}</span>
          {property.surface !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span>{property.surface} m²</span>
            </>
          )}
          {property.bedrooms !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span>{property.bedrooms} ch.</span>
            </>
          )}
          {property.rooms !== null && property.bedrooms === null && (
            <>
              <span aria-hidden="true">·</span>
              <span>{property.rooms} pièces</span>
            </>
          )}
          {property.furnished === true && (
            <>
              <span aria-hidden="true">·</span>
              <span>Meublé</span>
            </>
          )}
          {property.isIllustrationImage && imgSrc && !imgFailed && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#8A6D42]">Visuel d’illustration</span>
            </>
          )}
        </div>

        {/* Bottom bar: price & working actions */}
        <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE5DC]">
          <div>
            <div className="font-mono text-[15px] font-medium tabular-nums text-[#102C29]">
              {formatFCFA(property.price)}
            </div>
            {billing && (
              <div className="text-[11px] text-[#7A8185]">{billing}</div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleFavorite(property.id, property.title)}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-[2px] border transition-colors cursor-pointer ${
                fav
                  ? 'border-[#C4A474] bg-[#102C29] text-[#C4A474]'
                  : 'border-[#DDD8CE] text-[#565C60] hover:border-[#102C29] hover:text-[#102C29]'
              }`}
              aria-label={fav ? t.common.favorited : t.common.favorite}
              title={fav ? t.common.favorited : t.common.favorite}
            >
              <Heart className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => toggleCompare(property.id, property.title)}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-[2px] border transition-colors cursor-pointer ${
                cmp
                  ? 'border-[#C4A474] bg-[#C4A474] text-[#102C29]'
                  : 'border-[#DDD8CE] text-[#565C60] hover:border-[#102C29] hover:text-[#102C29]'
              }`}
              aria-label={cmp ? t.common.compared : t.common.compare}
              title={cmp ? t.common.compared : t.common.compare}
            >
              <Scale className="h-3.5 w-3.5" />
            </button>

            <Link
              to={`/biens/${property.slug}`}
              className="inline-flex h-8 items-center gap-1 rounded-[2px] border border-[#102C29] px-3 text-[12px] font-medium text-[#102C29] hover:bg-[#102C29] hover:text-white transition-colors whitespace-nowrap"
            >
              <span>{t.common.viewDetails}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
