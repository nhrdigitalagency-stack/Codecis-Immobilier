import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { useI18n } from '../../i18n/I18nContext';
import { dataService } from '../../services/dataService';

const CATEGORIES = [
  'Appartement',
  'Villa',
  'Résidence',
  'Studio',
  'Immeuble',
  'Terrain',
  'Bureau',
  'Boutique',
  'Campement',
  'Fonds de commerce',
];

export function SearchBar() {
  const { t } = useI18n();
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState<'vente' | 'location'>('vente');
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [furnished, setFurnished] = useState('');

  const selectedZone = SITE_CONFIG.zones.find((z) => z.city === city);
  const neighborhoods = selectedZone ? selectedZone.neighborhoods : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('transaction', transaction);
    if (city) params.set('city', city);
    if (neighborhood) params.set('neighborhood', neighborhood);
    if (category) params.set('category', category);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (bedrooms) params.set('bedrooms', bedrooms);
    if (furnished) params.set('furnished', furnished);

    dataService.trackEvent('property_search', Object.fromEntries(params.entries()));
    navigate(`/biens?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#DDD8CE] bg-[#FFFFFF] p-5 lg:p-6"
      aria-label="Moteur de recherche immobilier"
    >
      {/* Buy / Rent Tabs */}
      <div className="flex items-center gap-1 border-b border-[#EAE5DC] pb-4 mb-5">
        <button
          type="button"
          onClick={() => setTransaction('vente')}
          className={`px-5 py-2 text-[13px] font-semibold rounded-[2px] transition-colors cursor-pointer ${
            transaction === 'vente'
              ? 'bg-[#102C29] text-white'
              : 'text-[#565C60] hover:text-[#102C29]'
          }`}
        >
          {t.hero.buyTab}
        </button>
        <button
          type="button"
          onClick={() => setTransaction('location')}
          className={`px-5 py-2 text-[13px] font-semibold rounded-[2px] transition-colors cursor-pointer ${
            transaction === 'location'
              ? 'bg-[#102C29] text-white'
              : 'text-[#565C60] hover:text-[#102C29]'
          }`}
        >
          {t.hero.rentTab}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div>
          <label htmlFor="s-city" className="block text-[11px] font-medium text-[#565C60] mb-1">
            {t.hero.city}
          </label>
          <select
            id="s-city"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setNeighborhood('');
            }}
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[13px] text-[#171A1D]"
          >
            <option value="">{t.hero.all}</option>
            {SITE_CONFIG.zones.map((z) => (
              <option key={z.city} value={z.city}>
                {z.city}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="s-neigh" className="block text-[11px] font-medium text-[#565C60] mb-1">
            {t.hero.neighborhood}
          </label>
          <select
            id="s-neigh"
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            disabled={!city}
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[13px] text-[#171A1D] disabled:opacity-50"
          >
            <option value="">{t.hero.all}</option>
            {neighborhoods.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="s-cat" className="block text-[11px] font-medium text-[#565C60] mb-1">
            {t.hero.category}
          </label>
          <select
            id="s-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[13px] text-[#171A1D]"
          >
            <option value="">{t.hero.all}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="s-furn" className="block text-[11px] font-medium text-[#565C60] mb-1">
            {t.hero.furnished}
          </label>
          <select
            id="s-furn"
            value={furnished}
            onChange={(e) => setFurnished(e.target.value)}
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[13px] text-[#171A1D]"
          >
            <option value="">{t.hero.all}</option>
            <option value="true">{t.hero.yes}</option>
            <option value="false">{t.hero.no}</option>
          </select>
        </div>

        <div>
          <label htmlFor="s-min" className="block text-[11px] font-medium text-[#565C60] mb-1">
            {t.hero.minBudget} (FCFA)
          </label>
          <input
            id="s-min"
            type="number"
            min={0}
            step={50000}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="0"
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[13px] font-mono tabular-nums text-[#171A1D]"
          />
        </div>

        <div>
          <label htmlFor="s-max" className="block text-[11px] font-medium text-[#565C60] mb-1">
            {t.hero.maxBudget} (FCFA)
          </label>
          <input
            id="s-max"
            type="number"
            min={0}
            step={50000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Illimité"
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[13px] font-mono tabular-nums text-[#171A1D]"
          />
        </div>

        <div>
          <label htmlFor="s-bed" className="block text-[11px] font-medium text-[#565C60] mb-1">
            {t.hero.bedrooms}
          </label>
          <select
            id="s-bed"
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[13px] text-[#171A1D]"
          >
            <option value="">{t.hero.all}</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#102C29] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#C4A474] hover:text-[#102C29] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Search className="h-4 w-4" />
            <span>{t.hero.searchCta}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
