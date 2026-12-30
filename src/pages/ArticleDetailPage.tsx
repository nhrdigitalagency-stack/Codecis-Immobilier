import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Share2 } from 'lucide-react';
import { dataService } from '../services/dataService';
import { useUserLists } from '../hooks/useUserLists';
import { PageMeta } from '../components/ui/PageMeta';

export default function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { notify } = useUserLists();
  const articles = dataService.getArticles();
  const article = articles.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="pt-[74px] min-h-[70vh] flex flex-col items-center justify-center bg-[#F6F4EF] px-6 text-center">
        <PageMeta title="Article introuvable | CODECIS" description="Article introuvable." noIndex />
        <h1 className="font-display text-[38px] text-[#102C29]">Article introuvable</h1>
        <Link to="/actualites" className="mt-6 rounded-[2px] bg-[#102C29] px-5 py-2.5 text-[13px] text-white">
          Retour aux actualités
        </Link>
      </div>
    );
  }

  const related = articles.filter((a) => a.id !== article.id).slice(0, 2);

  return (
    <article className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta title={`${article.title} | CODECIS`} description={article.excerpt} />
      <div className="border-b border-[#DDD8CE] bg-white">
        <div className="mx-auto flex max-w-[900px] items-center gap-2 px-6 py-3.5 text-[12px] text-[#565C60]">
          <Link to="/" className="hover:text-[#102C29]">Accueil</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/actualites" className="hover:text-[#102C29]">Actualités</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate text-[#102C29]">{article.category}</span>
        </div>
      </div>

      <div className="mx-auto max-w-[900px] px-6 py-14">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#565C60]">
          <span>
            <span className="text-[#9A7C4F] font-medium">{article.category}</span> · {article.publishedAt} · {article.readTime}
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              notify('Lien de l’article copié.');
            }}
            className="inline-flex items-center gap-1.5 border border-[#DDD8CE] bg-white px-3 py-1.5 text-[12px] cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Partager</span>
          </button>
        </div>

        <h1 className="mt-4 font-display text-[clamp(2.3rem,4.2vw,3.6rem)] leading-[1.06] font-medium text-[#171A1D]">
          {article.title}
        </h1>

        {article.validationNote && (
          <div className="mt-5 border border-[#C4A474] bg-[#EDE9E0] p-4 text-[13px] text-[#4E5458]">
            {article.validationNote}
          </div>
        )}

        {article.imageUrl && (
          <div className="mt-8 aspect-[16/9] overflow-hidden border border-[#DDD8CE]">
            <img src={article.imageUrl} alt={article.title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          </div>
        )}

        <div className="mt-8 space-y-5 text-[16px] leading-[1.8] text-[#2F3336]">
          {article.content.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {related.length > 0 && (
          <div className="mt-16 border-t border-[#DDD8CE] pt-10">
            <h2 className="font-display text-[28px] font-medium text-[#102C29] mb-6">
              À lire également
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/actualites/${r.slug}`}
                  className="border border-[#DDD8CE] bg-white p-5 hover:border-[#C4A474] transition-colors"
                >
                  <div className="text-[11px] text-[#9A7C4F]">{r.category}</div>
                  <div className="mt-1 font-display text-[22px] leading-snug text-[#171A1D]">
                    {r.title}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
