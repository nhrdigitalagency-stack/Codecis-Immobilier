import { Link } from 'react-router-dom';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { SERVICES_DATA } from '../data/content';
import { buildWhatsAppUrl } from '../lib/format';
import { PageMeta } from '../components/ui/PageMeta';

export default function ServicesPage() {
  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta
        title="Nos services | CODECIS Immobilier"
        description="Achat, vente, location, gestion locative, expertise, lotissement, architecture, rénovation et décoration intérieure au Cameroun."
      />

      <div className="bg-[#102C29] text-white py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474]">
            Prestations &amp; expertises
          </div>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.4rem,4.2vw,3.9rem)] leading-[1.04] font-medium">
            Une expertise immobilière complète, au service de vos projets.
          </h1>
          <div className="mt-8 flex flex-wrap gap-2">
            {SERVICES_DATA.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="border border-[#2C4E49] px-3 py-1.5 text-[12px] text-[#DCE2E0] hover:border-[#C4A474] hover:text-[#C4A474] transition-colors"
              >
                {s.index}. {s.title}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-6 py-16 lg:px-10 divide-y divide-[#DDD8CE]">
        {SERVICES_DATA.map((srv, idx) => (
          <section
            key={srv.id}
            id={srv.id}
            className="scroll-mt-24 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
          >
            <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
              <span className="font-mono text-[12px] text-[#9A7C4F]">{srv.index}</span>
              <h2 className="mt-2 font-display text-[34px] leading-[1.08] font-medium text-[#102C29]">
                {srv.title}
              </h2>
              <p className="mt-4 text-[15px] leading-[1.72] text-[#3B4044]">{srv.description}</p>

              {srv.availabilityNote && (
                <div className="mt-4 border border-[#C4A474]/60 bg-[#EDE9E0] p-3.5 text-[13px] text-[#4E5458]">
                  {srv.availabilityNote}
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-[12px] font-mono tracking-[0.04em] text-[#7A8185] mb-3">
                    Prestations couvertes
                  </h3>
                  <ul className="space-y-2 text-[14px] text-[#2F3336]">
                    {srv.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2.5">
                        <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#9A7C4F]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-[12px] font-mono tracking-[0.04em] text-[#7A8185] mb-3">
                    Apports clés
                  </h3>
                  <ul className="space-y-2 text-[14px] text-[#2F3336]">
                    {srv.benefits.map((b) => (
                      <li key={b} className="border-b border-[#EAE5DC] pb-2">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to={`/contact?service=${encodeURIComponent(srv.title)}`}
                  className="inline-flex items-center gap-2 rounded-[2px] bg-[#102C29] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#173B37]"
                >
                  <span>Prendre contact</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    `Bonjour CODECIS Immobilier, je souhaite des informations concernant votre prestation : ${srv.title}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-[2px] border border-[#102C29] px-5 py-2.5 text-[13px] font-semibold text-[#102C29] hover:bg-white"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#9A7C4F]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
              {srv.imageUrl ? (
                <div className="overflow-hidden border border-[#DDD8CE] aspect-[4/3] bg-[#102C29]">
                  <img
                    src={srv.imageUrl}
                    alt={`${srv.title} — illustration`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="border border-[#DDD8CE] bg-[#102C29] text-[#F6F4EF] aspect-[4/3] p-8 flex flex-col justify-between">
                  <span className="font-mono text-[12px] text-[#C4A474]">Pôle {srv.index}</span>
                  <div className="font-display text-[32px] leading-tight">{srv.title}</div>
                  <div className="text-[12px] text-[#9AB0AC]">CODECIS SARL · Yaoundé &amp; Douala</div>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
