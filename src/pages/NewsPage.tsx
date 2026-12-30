import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { dataService } from '../services/dataService';
import { PageMeta } from '../components/ui/PageMeta';

const CATEGORIES = [
  'Toutes',
  'Conseils immobiliers',
  'Investissement',
  'Actualité du marché',
  'Droit immobilier',
  'Gestion locative',
  'Construction et rénovation',
];

export default function NewsPage() {
  const articles = dataService.getArticles();
  const [cat, setCat] = useState('Toutes');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (cat !== 'Toutes' && a.category !== cat) return false;
      if (q && !`${a.title} ${a.excerpt}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [articles, cat, query]);

  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta
        title="Actualités et conseils | CODECIS Immobilier"
        description="Guides pratiques, conseils d’investissement, gestion locative et droit immobilier au Cameroun."
      />

      <div className="bg-[#102C29] text-white py-14">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474]">
            Revue éditoriale
          </div>
          <h1 className="mt-2 font-display text-[clamp(2.4rem,4vw,3.7rem)] leading-[1.05] font-medium">
            Actualités et conseils immobiliers
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8 sm:py-12 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#DDD8CE] pb-6 mb-10">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3 py-1.5 text-[12px] rounded-[2px] border cursor-pointer whitespace-nowrap shrink-0 ${
                  cat === c
                    ? 'border-[#102C29] bg-[#102C29] text-white'
                    : 'border-[#DDD8CE] bg-white text-[#565C60] hover:text-[#102C29]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un article..."
            className="w-full lg:w-64 rounded-[2px] border border-[#DDD8CE] bg-white px-3.5 py-2 text-[13px]"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="border border-[#DDD8CE] bg-white p-10 text-center text-[#565C60]">
            Aucun article dans cette catégorie pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((art) => (
              <Link
                key={art.id}
                to={`/actualites/${art.slug}`}
                className="group flex flex-col border border-[#DDD8CE] bg-white hover:border-[#C4A474] transition-colors"
              >
                {art.imageUrl && (
                  <div className="aspect-[16/10] overflow-hidden bg-[#102C29]">
                    <img
                      src={art.imageUrl}
                      alt={art.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                )}
                <div className="p-6 flex flex-1 flex-col">
                  <div className="text-[12px] text-[#565C60]">
                    <span className="text-[#9A7C4F] font-medium">{art.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{art.readTime}</span>
                    {art.status === 'a_valider' && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#8A6D42]">À valider</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-2 font-display text-[25px] leading-[1.15] font-medium text-[#171A1D] group-hover:text-[#102C29]">
                    {art.title}
                  </h2>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#565C60]">{art.excerpt}</p>
                  <div className="mt-auto pt-4 text-[11px] font-mono text-[#7A8185]">
                    {art.publishedAt}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
