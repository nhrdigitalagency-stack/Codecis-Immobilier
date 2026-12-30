import { Link } from 'react-router-dom';
import { dataService } from '../services/dataService';
import { useUserLists } from '../hooks/useUserLists';
import { PageMeta } from '../components/ui/PageMeta';
import { PropertyCard } from '../components/properties/PropertyCard';

export default function FavoritesPage() {
  const { favorites } = useUserLists();
  const items = dataService.getProperties().filter((p) => favorites.includes(p.id));

  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta title="Mes favoris | CODECIS Immobilier" description="Votre sélection de biens favoris." noIndex />
      <div className="bg-[#102C29] text-white py-12 sm:py-14">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          <h1 className="font-display text-[clamp(2rem,4vw,2.625rem)] leading-tight font-medium">
            Biens enregistrés ({items.length})
          </h1>
        </div>
      </div>
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8 sm:py-12 lg:px-10">
        {items.length === 0 ? (
          <div className="border border-[#DDD8CE] bg-white p-12 text-center">
            <p className="font-display text-[28px] text-[#171A1D]">Aucun bien enregistré pour le moment.</p>
            <Link to="/biens" className="mt-6 inline-block rounded-[2px] bg-[#102C29] px-6 py-3 text-[13px] font-semibold text-white">
              Explorer le catalogue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
