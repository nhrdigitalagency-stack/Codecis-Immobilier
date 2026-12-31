import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_CONFIG, SITE_MEDIA } from '../config/site';
import { PageMeta } from '../components/ui/PageMeta';

gsap.registerPlugin(ScrollTrigger);

export default function AgencyPage() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.history-line-fill',
        { scaleY: 0, transformOrigin: 'top center' },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.history-timeline',
            start: 'top 72%',
            end: 'bottom 70%',
            scrub: 0.4,
          },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta
        title="L’agence | CODECIS Immobilier"
        description="Histoire de CODECIS SARL depuis 2001, agrément d’État 2004, valeurs, métiers pluridisciplinaires et implantations à Yaoundé et Douala."
      />

      <div className="bg-[#102C29] text-white py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474]">
              {SITE_CONFIG.legalName}
            </div>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,4.2vw,3.9rem)] leading-[1.04] font-medium">
              Plus de deux décennies au service de vos projets immobiliers.
            </h1>
            <p className="mt-5 max-w-[54ch] text-[15px] leading-[1.7] text-[#C9D3D1]">
              Créée en 2001 et agréée par l’État camerounais en 2004, CODECIS conjugue ancrage
              institutionnel, accompagnement juridique et compétences techniques du bâtiment.
            </p>
          </div>
          <div className="lg:col-span-5 aspect-[16/10] overflow-hidden border border-[#21403C]">
            <img
              src={SITE_MEDIA.villaJardin}
              alt="Propriété résidentielle du portefeuille CODECIS Immobilier"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* History timeline */}
      <section className="mx-auto max-w-[1200px] px-6 py-20 lg:px-10">
        <h2 className="font-display text-[36px] font-medium text-[#102C29] mb-12">
          Repères historiques
        </h2>
        <div className="history-timeline relative pl-8 sm:pl-12 space-y-10">
          <div className="absolute left-2 top-2 bottom-2 w-[1px] bg-[#DDD8CE]" aria-hidden="true" />
          <div className="history-line-fill absolute left-2 top-2 bottom-2 w-[2px] bg-[#C4A474]" aria-hidden="true" />
          {SITE_CONFIG.history.map((item) => (
            <div key={`${item.year}-${item.title}`} className="border-b border-[#EAE5DC] pb-8 last:border-b-0">
              <div className="font-mono text-[14px] text-[#9A7C4F] tabular-nums">{item.year}</div>
              <h3 className="mt-1 font-display text-[28px] font-medium text-[#171A1D]">
                {item.title}
              </h3>
              <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#565C60]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-[#DDD8CE] bg-white py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <h2 className="font-display text-[36px] font-medium text-[#102C29] mb-10">
            Nos valeurs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#DDD8CE]">
            {SITE_CONFIG.values.map((v, i) => (
              <div key={v.title} className="border-r border-b border-[#DDD8CE] p-7">
                <span className="font-mono text-[11px] text-[#9A7C4F]">0{i + 1}</span>
                <h3 className="mt-2 font-display text-[26px] font-medium text-[#171A1D]">
                  {v.title}
                </h3>
                <p className="mt-2 text-[14px] text-[#565C60]">{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Multidisciplinary competencies (no invented names or fake portraits) */}
      <section className="mx-auto max-w-[1400px] px-6 py-20 lg:px-10">
        <h2 className="font-display text-[36px] font-medium text-[#102C29] mb-3">
          Compétences réunies au sein de la structure
        </h2>
        <p className="text-[14px] text-[#565C60] mb-10">
          Présentation des pôles de compétences — aucun nom ni portrait fictif affiché.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SITE_CONFIG.teamRoles.map((t) => (
            <div key={t.role} className="border border-[#DDD8CE] bg-white p-6">
              <h3 className="font-display text-[24px] font-medium text-[#102C29]">{t.role}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#565C60]">{t.scope}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Administrative registrations */}
      <section className="bg-[#102C29] text-white py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <h2 className="font-display text-[32px] font-medium mb-8">
            Agréments et informations administratives
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 text-[13px]">
            <div>
              <div className="text-[11px] font-mono text-[#C4A474]">Décision ministérielle</div>
              <div className="mt-1">{SITE_CONFIG.administrative.decision}</div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#C4A474]">Carte professionnelle</div>
              <div className="mt-1 font-mono">{SITE_CONFIG.administrative.professionalCard}</div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#C4A474]">Registre du commerce</div>
              <div className="mt-1 font-mono">{SITE_CONFIG.administrative.tradeRegister}</div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#C4A474]">Numéro contribuable</div>
              <div className="mt-1 font-mono">{SITE_CONFIG.administrative.taxpayerNumber}</div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#C4A474]">Boîte postale</div>
              <div className="mt-1">{SITE_CONFIG.administrative.poBox}</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
