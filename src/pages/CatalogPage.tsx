import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { LayoutGrid, List, Share2, SlidersHorizontal, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { dataService } from '../services/dataService';
import { useI18n } from '../i18n/I18nContext';
import { useUserLists } from '../hooks/useUserLists';
import { PageMeta } from '../components/ui/PageMeta';
import { PropertyCard } from '../components/properties/PropertyCard';

gsap.registerPlugin(Flip);

const CATEGORIES = [
  'Villa',
  'Résidence',
  'Appartement',
  'Studio',
  'Immeuble',
  'Terrain',
  'Bureau',
  'Boutique',
  'Campement',
  'Fonds de commerce',
];

const PAGE_SIZE = 9;

export default function CatalogPage() {
  const { t } = useI18n();
  const { notify } = useUserLists();
  const [searchParams, setSearchParams] = useSearchParams();
  const gridContainerRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Synced filter state from URL params
  const q = searchParams.get('q') || '';
  const transaction = searchParams.get('transaction') || '';
  const city = searchParams.get('city') || '';
  const neighborhood = searchParams.get('neighborhood') || '';
  const category = searchParams.get('category') || '';
  const furnished = searchParams.get('furnished') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const bedrooms = searchParams.get('bedrooms') || '';
  const sort = searchParams.get('sort') || 'recent';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const allPublished = useMemo(
    () =>
      dataService
        .getProperties()
        .filter((p) => p.status !== 'brouillon' && p.status !== 'archive'),
    []
  );

  const captureFlip = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !gridContainerRef.current) return;
    const items = gridContainerRef.current.querySelectorAll('[data-flip-id]');
    if (items.length > 0) {
      flipStateRef.current = Flip.getState(items);
    }
  };

  const updateParam = (key: string, value: string) => {
    captureFlip();
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next, { replace: true });
    dataService.trackEvent('filter_applied', { key, value });
  };

  const resetFilters = () => {
    captureFlip();
    setSearchParams({}, { replace: true });
  };

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;
    const minBeds = bedrooms ? Number(bedrooms) : 0;

    const list = allPublished.filter((p) => {
      if (transaction && p.transactionType !== transaction) return false;
      if (city && p.city !== city) return false;
      if (neighborhood && p.neighborhood !== neighborhood) return false;
      if (category && p.category !== category) return false;
      if (furnished === 'true' && p.furnished !== true) return false;
      if (furnished === 'false' && p.furnished !== false) return false;
      if (p.price < min || p.price > max) return false;
      if (minBeds > 0 && (p.bedrooms ?? 0) < minBeds) return false;
      if (query) {
        const hay = `${p.title} ${p.city} ${p.neighborhood} ${p.category} ${p.reference} ${p.description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (sort === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }, [allPublished, q, transaction, city, neighborhood, category, furnished, minPrice, maxPrice, bedrooms, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Execute GSAP Flip layout animation whenever filtered results or viewMode change
  useEffect(() => {
    if (!flipStateRef.current) return;
    const state = flipStateRef.current;
    flipStateRef.current = null;
    Flip.from(state, {
      duration: 0.48,
      ease: 'power2.inOut',
      absolute: false,
      onEnter: (els) =>
        gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.35 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.25 }),
    });
  }, [filtered.length, viewMode, page, transaction, city, category, furnished, sort]);

  const activeZone = SITE_CONFIG.zones.find((z) => z.city === city);
  const availableNeighborhoods = activeZone ? activeZone.neighborhoods : [];

  const shareSearch = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    notify('Lien de la recherche copié.');
  };

  const FiltersPanel = (
    <div className="space-y-4">
      <div>
        <label htmlFor="f-q" className="block text-[11px] font-medium text-[#565C60] mb-1">
          Recherche mot-clé / référence
        </label>
        <input
          id="f-q"
          type="search"
          value={q}
          onChange={(e) => updateParam('q', e.target.value)}
          placeholder="Bastos, villa, COD-YDE..."
          className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[13px]"
        />
      </div>

      <div>
        <label htmlFor="f-tx" className="block text-[11px] font-medium text-[#565C60] mb-1">
          Transaction
        </label>
        <select
          id="f-tx"
          value={transaction}
          onChange={(e) => updateParam('transaction', e.target.value)}
          className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[13px]"
        >
          <option value="">Toutes</option>
          <option value="vente">Vente</option>
          <option value="location">Location</option>
        </select>
      </div>

      <div>
        <label htmlFor="f-city" className="block text-[11px] font-medium text-[#565C60] mb-1">
          Ville
        </label>
        <select
          id="f-city"
          value={city}
          onChange={(e) => {
            captureFlip();
            const next = new URLSearchParams(searchParams);
            if (e.target.value) next.set('city', e.target.value);
            else next.delete('city');
            next.delete('neighborhood');
            next.delete('page');
            setSearchParams(next, { replace: true });
          }}
          className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[13px]"
        >
          <option value="">Toutes</option>
          {SITE_CONFIG.zones.map((z) => (
            <option key={z.city} value={z.city}>
              {z.city}
            </option>
          ))}
        </select>
      </div>

      {availableNeighborhoods.length > 0 && (
        <div>
          <label htmlFor="f-neigh" className="block text-[11px] font-medium text-[#565C60] mb-1">
            Quartier
          </label>
          <select
            id="f-neigh"
            value={neighborhood}
            onChange={(e) => updateParam('neighborhood', e.target.value)}
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[13px]"
          >
            <option value="">Tous</option>
            {availableNeighborhoods.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="f-cat" className="block text-[11px] font-medium text-[#565C60] mb-1">
          Catégorie
        </label>
        <select
          id="f-cat"
          value={category}
          onChange={(e) => updateParam('category', e.target.value)}
          className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[13px]"
        >
          <option value="">Toutes</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-furn" className="block text-[11px] font-medium text-[#565C60] mb-1">
          Meublé / Non meublé
        </label>
        <select
          id="f-furn"
          value={furnished}
          onChange={(e) => updateParam('furnished', e.target.value)}
          className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[13px]"
        >
          <option value="">Indifférent</option>
          <option value="true">Meublé</option>
          <option value="false">Non meublé</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="f-min" className="block text-[11px] font-medium text-[#565C60] mb-1">
            Min (FCFA)
          </label>
          <input
            id="f-min"
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-2.5 py-2 text-[12px] font-mono tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="f-max" className="block text-[11px] font-medium text-[#565C60] mb-1">
            Max (FCFA)
          </label>
          <input
            id="f-max"
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-white px-2.5 py-2 text-[12px] font-mono tabular-nums"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full rounded-[2px] border border-[#102C29] px-3 py-2 text-[12px] font-semibold text-[#102C29] hover:bg-[#102C29] hover:text-white transition-colors cursor-pointer"
      >
        {t.common.resetFilters}
      </button>
    </div>
  );

  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta
        title="Nos biens immobiliers | CODECIS Immobilier"
        description="Catalogue immobilier CODECIS : villas, appartements, studios, immeubles et terrains à vendre ou à louer à Yaoundé, Douala et Kribi."
      />

      {/* Page heading */}
      <div className="bg-[#102C29] text-white py-14">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474]">
            Catalogue immobilier
          </div>
          <h1 className="mt-2 font-display text-[clamp(2.4rem,4vw,3.8rem)] leading-[1.04] font-medium">
            Nos biens à Yaoundé, Douala et Kribi
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-[#C9D3D1]">
            Base initiale issue de l’inventaire de migration : les caractéristiques non encore
            confirmées (surfaces, périodicités locatives, photos d’origine) sont signalées avec
            transparence.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8 sm:py-12 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop sidebar filters */}
          <aside className="hidden lg:block lg:col-span-3 border border-[#DDD8CE] bg-[#EDE9E0] p-5 sticky top-24">
            <h2 className="font-display text-[24px] font-medium text-[#102C29] mb-4">
              Filtres
            </h2>
            {FiltersPanel}
          </aside>

          {/* Results area */}
          <div className="lg:col-span-9">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD8CE] pb-4 mb-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 rounded-[2px] border border-[#102C29] px-3 py-2 text-[12px] font-semibold text-[#102C29] cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Filtres</span>
                </button>
                <span className="text-[13px] text-[#565C60] tabular-nums">
                  <strong className="text-[#171A1D]">{filtered.length}</strong>{' '}
                  {filtered.length > 1 ? 'résultats' : 'résultat'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <select
                  aria-label="Trier les résultats"
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="flex-1 sm:flex-initial min-w-[140px] rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[12px] text-[#171A1D]"
                >
                  <option value="recent">Plus récents</option>
                  <option value="price_asc">Prix croissant</option>
                  <option value="price_desc">Prix décroissant</option>
                </select>

                <button
                  type="button"
                  onClick={shareSearch}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-[#DDD8CE] bg-white px-3 text-[12px] text-[#171A1D] hover:border-[#102C29] cursor-pointer"
                  title="Copier le lien de recherche"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Partager</span>
                </button>

                <div className="inline-flex border border-[#DDD8CE] rounded-[2px] bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      captureFlip();
                      setViewMode('grid');
                    }}
                    className={`h-9 w-9 inline-flex items-center justify-center cursor-pointer ${
                      viewMode === 'grid' ? 'bg-[#102C29] text-white' : 'text-[#565C60]'
                    }`}
                    aria-label="Affichage grille"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      captureFlip();
                      setViewMode('list');
                    }}
                    className={`h-9 w-9 inline-flex items-center justify-center cursor-pointer ${
                      viewMode === 'list' ? 'bg-[#102C29] text-white' : 'text-[#565C60]'
                    }`}
                    aria-label="Affichage liste"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {paginated.length === 0 ? (
              <div className="border border-[#DDD8CE] bg-white p-12 text-center">
                <p className="font-display text-[28px] text-[#171A1D]">{t.common.noResults}</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-[2px] bg-[#102C29] px-5 py-2.5 text-[13px] font-semibold text-white cursor-pointer"
                >
                  {t.common.resetFilters}
                </button>
              </div>
            ) : (
              <div
                ref={gridContainerRef}
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'
                    : 'flex flex-col gap-5'
                }
              >
                {paginated.map((p) => (
                  <PropertyCard key={p.id} property={p} layout={viewMode} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => updateParam('page', String(n))}
                    className={`h-9 min-w-9 px-3 rounded-[2px] border text-[13px] font-mono cursor-pointer ${
                      n === page
                        ? 'border-[#102C29] bg-[#102C29] text-white'
                        : 'border-[#DDD8CE] bg-white text-[#171A1D] hover:border-[#102C29]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#0B1F1D]/70 flex justify-end"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-[min(340px,90vw)] h-full overflow-y-auto bg-[#F6F4EF] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5 border-b border-[#DDD8CE] pb-3">
              <h2 className="font-display text-[26px] font-medium">Filtres</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="h-9 w-9 inline-flex items-center justify-center border border-[#DDD8CE]"
                aria-label="Fermer les filtres"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {FiltersPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-5 w-full rounded-[2px] bg-[#C4A474] py-3 text-[13px] font-semibold text-[#102C29]"
            >
              Voir les {filtered.length} résultats
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
