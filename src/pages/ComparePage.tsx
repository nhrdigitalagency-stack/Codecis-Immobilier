import { Link } from 'react-router-dom';
import { dataService } from '../services/dataService';
import { useUserLists } from '../hooks/useUserLists';
import { formatBillingPeriod, formatFCFA, formatPropertyStatus } from '../lib/format';
import { PageMeta } from '../components/ui/PageMeta';

export default function ComparePage() {
  const { compareIds, toggleCompare, clearCompare } = useUserLists();
  const items = dataService.getProperties().filter((p) => compareIds.includes(p.id));

  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta title="Comparateur | CODECIS Immobilier" description="Comparez jusqu’à 3 biens immobiliers." noIndex />
      <div className="bg-[#102C29] text-white py-12 sm:py-14">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-[clamp(2rem,4vw,2.625rem)] leading-tight font-medium">
            Comparateur de biens ({items.length}/3)
          </h1>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="rounded-[2px] border border-[#C4A474] px-4 py-2 text-[12px] text-[#C4A474] cursor-pointer"
            >
              Vider la sélection
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8 sm:py-12 lg:px-10 overflow-x-auto">
        {items.length === 0 ? (
          <div className="border border-[#DDD8CE] bg-white p-12 text-center">
            <p className="font-display text-[28px]">Sélectionnez jusqu’à 3 biens depuis le catalogue pour les comparer.</p>
            <Link to="/biens" className="mt-6 inline-block rounded-[2px] bg-[#102C29] px-6 py-3 text-[13px] font-semibold text-white">
              Parcourir les biens
            </Link>
          </div>
        ) : (
          <table className="w-full min-w-[640px] border-collapse bg-white border border-[#DDD8CE] text-[14px]">
            <thead>
              <tr className="border-b border-[#DDD8CE] bg-[#EDE9E0]">
                <th className="p-4 text-left font-mono text-[11px] text-[#565C60]">Critère</th>
                {items.map((p) => (
                  <th key={p.id} className="p-4 text-left align-top border-l border-[#DDD8CE]">
                    <div className="font-mono text-[11px] text-[#9A7C4F]">{p.reference}</div>
                    <Link to={`/biens/${p.slug}`} className="mt-1 block font-display text-[22px] font-medium text-[#102C29] hover:underline">
                      {p.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      className="mt-2 text-[11px] text-[#7A8185] hover:text-[#9A342D] cursor-pointer"
                    >
                      Retirer
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE5DC]">
              {[
                { label: 'Prix', render: (p: typeof items[number]) => `${formatFCFA(p.price)} ${formatBillingPeriod(p.billingPeriod)}` },
                { label: 'Transaction', render: (p: typeof items[number]) => (p.transactionType === 'vente' ? 'Vente' : 'Location') },
                { label: 'Catégorie', render: (p: typeof items[number]) => p.category },
                { label: 'Ville / Quartier', render: (p: typeof items[number]) => `${p.city} — ${p.neighborhood}` },
                { label: 'Surface', render: (p: typeof items[number]) => (p.surface !== null ? `${p.surface} m²` : 'À confirmer') },
                { label: 'Chambres', render: (p: typeof items[number]) => (p.bedrooms !== null ? String(p.bedrooms) : 'À confirmer') },
                { label: 'Meublé', render: (p: typeof items[number]) => (p.furnished === true ? 'Oui' : p.furnished === false ? 'Non' : 'À confirmer') },
                { label: 'Statut', render: (p: typeof items[number]) => formatPropertyStatus(p.status) },
              ].map((row) => (
                <tr key={row.label}>
                  <td className="p-4 font-medium text-[#565C60] bg-[#FAF8F4]">{row.label}</td>
                  {items.map((p) => (
                    <td key={p.id} className="p-4 border-l border-[#DDD8CE] tabular-nums">
                      {row.render(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
