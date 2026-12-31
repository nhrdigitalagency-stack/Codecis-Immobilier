import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, ChevronDown, MessageCircle } from 'lucide-react';
import { SITE_CONFIG, SITE_MEDIA } from '../config/site';
import { SERVICES_DATA, FAQ_ITEMS } from '../data/content';
import { dataService } from '../services/dataService';
import { useI18n } from '../i18n/I18nContext';
import { buildWhatsAppUrl } from '../lib/format';
import { PageMeta } from '../components/ui/PageMeta';
import { SearchBar } from '../components/properties/SearchBar';
import { HorizontalShowcase } from '../components/animations/HorizontalShowcase';

gsap.registerPlugin(ScrollTrigger);

const ArchitecturalExperience = lazy(() => import('../components/three/ArchitecturalExperience'));

const CATEGORY_CARDS = [
  { label: 'Appartements', category: 'Appartement', image: SITE_MEDIA.residencePeche },
  { label: 'Villas', category: 'Villa', image: SITE_MEDIA.villaJardin },
  { label: 'Studios', category: 'Studio' },
  { label: 'Terrains', category: 'Terrain' },
  { label: 'Immeubles', category: 'Immeuble', image: SITE_MEDIA.immeubleR3Gris },
  { label: 'Locaux professionnels', category: 'Bureau' },
  { label: 'Biens meublés', category: '', furnished: 'true' },
  { label: 'Fonds de commerce', category: 'Fonds de commerce' },
];

const JOURNEY_STEPS = [
  {
    index: '01',
    title: 'Présentez votre projet',
    desc: 'Échangez avec un conseiller sur vos objectifs, votre budget, vos quartiers prioritaires ou le bien à valoriser.',
  },
  {
    index: '02',
    title: 'Découvrez une sélection adaptée',
    desc: 'Nous filtrons les biens disponibles et vérifions les informations essentielles avant chaque proposition.',
  },
  {
    index: '03',
    title: 'Organisez votre visite',
    desc: 'Planification des visites accompagnées à Yaoundé, Douala ou Kribi selon vos disponibilités.',
  },
  {
    index: '04',
    title: 'Finalisez avec accompagnement',
    desc: 'Appui commercial, juridique et administratif jusqu’à la signature devant les professionnels habilités.',
  },
];

export default function HomePage() {
  const { t } = useI18n();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(FAQ_ITEMS[0].id);

  const allProperties = dataService.getProperties().filter((p) => p.status !== 'archive' && p.status !== 'brouillon');
  const featured = allProperties.filter((p) => p.featured);
  const showcaseProperties = featured.length >= 4 ? featured : allProperties.slice(0, 6);
  const articles = dataService.getArticles().slice(0, 3);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Cinematic Hero Reveal
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '.hero-photo-mask',
        { clipPath: 'inset(6% 0% 6% 0%)', scale: 1.09 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1.0, duration: 1.3 }
      )
        .from(
          '.hero-line',
          { y: 36, opacity: 0, duration: 0.85, stagger: 0.1, clearProps: 'transform,opacity' },
          '-=0.95'
        )
        .from(
          '.hero-cta-item',
          { y: 18, opacity: 0, duration: 0.6, stagger: 0.08, clearProps: 'transform,opacity' },
          '-=0.45'
        );

      // Subtle hero parallax while scrolling down
      gsap.to('.hero-photo-mask', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Architectural parallax on multi-layer imagery
      gsap.utils.toArray<HTMLElement>('.parallax-media').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      // Scroll reveals for editorial blocks
      gsap.utils.toArray<HTMLElement>('.reveal-block').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // Trust indicators staggered reveal
      gsap.from('.trust-stat', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.trust-strip',
          start: 'top 88%',
          once: true,
        },
      });

      // Scrubbed 4-step client journey line
      gsap.fromTo(
        '.journey-progress',
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.journey-grid',
            start: 'top 78%',
            end: 'bottom 68%',
            scrub: 0.5,
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef}>
      <PageMeta
        title="CODECIS Immobilier | Agence immobilière agréée au Cameroun"
        description="Découvrez les biens immobiliers CODECIS à Yaoundé, Douala et Kribi. Achat, vente, location, gestion locative et accompagnement immobilier."
      />

      {/* SECTION 1: Hero immersif cinématographique */}
      <section className="hero-section relative min-h-[82svh] sm:min-h-[88vh] flex items-center bg-[#102C29] text-[#F6F4EF] overflow-hidden pt-24 pb-16 sm:pb-24">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={SITE_MEDIA.villaJardin}
            alt="Villa résidentielle avec jardin — CODECIS Immobilier"
            referrerPolicy="no-referrer"
            className="hero-photo-mask h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F1D] via-[#102C29]/65 to-[#0B1F1D]/70" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20">
          <div className="max-w-3xl">
            <div className="hero-line text-[11px] sm:text-[12px] font-mono tracking-[0.12em] text-[#C4A474]">
              {t.hero.kicker}
            </div>

            <h1 className="hero-line mt-4 sm:mt-5 font-display text-[clamp(2.25rem,5.2vw,4.9rem)] leading-[1.03] font-medium text-white">
              {t.hero.title}
            </h1>

            <p className="hero-line mt-5 sm:mt-6 max-w-[54ch] text-[15px] sm:text-[16px] leading-[1.68] text-[#E2E6E4]">
              {t.hero.subtitle}
            </p>

            <div className="hero-cta-item mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/biens"
                className="inline-flex items-center gap-2 rounded-[2px] bg-[#C4A474] px-6 py-3.5 text-[13px] font-semibold tracking-[0.02em] text-[#102C29] hover:bg-[#d2b587] transition-colors"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/confier-mon-bien"
                className="inline-flex items-center gap-2 rounded-[2px] border border-[#F6F4EF]/50 px-6 py-3.5 text-[13px] font-semibold text-white hover:border-[#C4A474] hover:text-[#C4A474] transition-colors"
              >
                <span>{t.hero.secondaryCta}</span>
              </Link>
            </div>
          </div>

          <a
            href="#recherche"
            className="hero-cta-item mt-14 inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.1em] uppercase text-[#C9D3D1] hover:text-[#C4A474] transition-colors"
          >
            <ArrowDown className="h-3.5 w-3.5" />
            <span>{t.hero.scrollHint}</span>
          </a>
        </div>
      </section>

      {/* SECTION 2: Moteur de recherche intégré */}
      <section id="recherche" className="relative z-20 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10 -mt-8 sm:-mt-14">
        <SearchBar />
      </section>

      {/* SECTION 3: Indicateurs institutionnels (100% vérifiés) */}
      <section className="trust-strip mx-auto max-w-[1400px] px-4 sm:px-6 py-12 sm:py-16 lg:px-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#DDD8CE]">
          {[
            { value: t.trust.since2001, sub: t.trust.since2001Sub },
            { value: t.trust.accredited2004, sub: t.trust.accredited2004Sub },
            { value: t.trust.twoAgencies, sub: t.trust.twoAgenciesSub },
            { value: t.trust.cfc2018, sub: t.trust.cfc2018Sub },
          ].map((stat, idx) => (
            <div
              key={stat.value}
              className={`trust-stat py-7 pr-5 ${
                idx > 0 ? 'lg:border-l lg:border-[#DDD8CE] lg:pl-7' : ''
              } ${idx % 2 === 1 ? 'border-l border-[#DDD8CE] pl-5 lg:pl-7' : ''}`}
            >
              <div className="font-display text-[28px] lg:text-[34px] leading-tight font-medium text-[#102C29]">
                {stat.value}
              </div>
              <div className="mt-1.5 text-[12px] text-[#565C60]">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: Horizontal Property Showcase (GSAP ScrollTrigger pin) */}
      <HorizontalShowcase properties={showcaseProperties} />

      {/* SECTION 5: Catégories immobilières */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 py-16 sm:py-24 lg:px-10">
        <div className="reveal-block flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <div className="text-[12px] font-mono tracking-[0.05em] text-[#9A7C4F]">
              Typologies
            </div>
            <h2 className="mt-2 font-display text-[clamp(2.2rem,3.4vw,3.2rem)] leading-[1.06] font-medium text-[#171A1D]">
              {t.sections.categoriesTitle}
            </h2>
          </div>
          <Link to="/biens" className="nav-underline text-[13px] font-medium text-[#102C29] self-start md:self-auto">
            Explorer par critère
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORY_CARDS.map((card) => {
            const href = card.furnished
              ? `/biens?furnished=true`
              : `/biens?category=${encodeURIComponent(card.category)}`;
            return (
              <Link
                key={card.label}
                to={href}
                className="group relative flex flex-col justify-end overflow-hidden border border-[#DDD8CE] aspect-[4/3] bg-[#102C29] p-5"
              >
                {card.image && (
                  <>
                    <img
                      src={card.image}
                      alt={card.label}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-[1.06]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F1D]/90 via-[#0B1F1D]/30 to-transparent" />
                  </>
                )}
                <div className="relative z-10 flex items-center justify-between gap-2 text-white">
                  <span className="font-display text-[26px] leading-none font-medium">
                    {card.label}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#C4A474] transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: Présentation éditoriale avec Architectural Parallax */}
      <section className="border-t border-[#DDD8CE] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-16 sm:py-24 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="reveal-block lg:col-span-5">
              <div className="text-[12px] font-mono tracking-[0.05em] text-[#9A7C4F]">
                {SITE_CONFIG.legalName}
              </div>
              <h2 className="mt-3 font-display text-[clamp(2.2rem,3.4vw,3.3rem)] leading-[1.06] font-medium text-[#171A1D]">
                {t.sections.aboutTitle}
              </h2>
              <p className="mt-5 text-[15px] leading-[1.72] text-[#4E5458]">
                {t.sections.aboutBody}
              </p>
              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#EAE5DC] pt-5 text-[12px] text-[#565C60]">
                <div>
                  <div className="font-mono text-[#102C29] font-medium">
                    {SITE_CONFIG.administrative.professionalCard}
                  </div>
                  <div className="mt-0.5">Carte professionnelle</div>
                </div>
                <div>
                  <div className="font-mono text-[#102C29] font-medium">ANAIC · 2004</div>
                  <div className="mt-0.5">Agence membre fondateur</div>
                </div>
              </div>
              <Link
                to="/agence"
                className="mt-8 inline-flex items-center gap-2 rounded-[2px] bg-[#102C29] px-6 py-3 text-[13px] font-semibold text-white hover:bg-[#173B37] transition-colors"
              >
                <span>{t.sections.aboutCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-12 gap-4 items-end">
              <div className="col-span-8 overflow-hidden aspect-[4/3] bg-[#102C29]">
                <img
                  src={SITE_MEDIA.villaGrise}
                  alt="Villa résidentielle — portefeuille CODECIS Immobilier"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="parallax-media h-[114%] w-full object-cover"
                />
              </div>
              <div className="col-span-4 overflow-hidden aspect-[3/4] bg-[#102C29]">
                <img
                  src={SITE_MEDIA.villaColonnes}
                  alt="Résidence à colonnes — portefeuille CODECIS Immobilier"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="parallax-media h-[114%] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: Nos services (8 pôles majeurs) */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 py-16 sm:py-24 lg:px-10">
        <div className="reveal-block flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <div className="text-[12px] font-mono tracking-[0.05em] text-[#9A7C4F]">
              Savoir-faire
            </div>
            <h2 className="mt-2 font-display text-[clamp(2.2rem,3.4vw,3.2rem)] leading-[1.06] font-medium text-[#171A1D]">
              {t.sections.servicesTitle}
            </h2>
          </div>
          <Link to="/services" className="nav-underline text-[13px] font-medium text-[#102C29]">
            Voir les 11 prestations
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#DDD8CE]">
          {SERVICES_DATA.slice(0, 8).map((srv) => (
            <Link
              key={srv.id}
              to={`/services#${srv.id}`}
              className="group flex flex-col justify-between border-r border-b border-[#DDD8CE] bg-[#FFFFFF] p-6 lg:p-7 hover:bg-[#102C29] hover:text-white transition-colors"
            >
              <div>
                <span className="font-mono text-[12px] text-[#9A7C4F] group-hover:text-[#C4A474]">
                  {srv.index}.
                </span>
                <h3 className="mt-3 font-display text-[25px] leading-[1.12] font-medium">
                  {srv.title}
                </h3>
                <p className="mt-3 text-[13px] leading-relaxed text-[#565C60] group-hover:text-[#C9D3D1]">
                  {srv.shortDescription}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#102C29] group-hover:text-[#C4A474]">
                <span>Découvrir</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 8: Expérience architecturale 3D (lazy-loaded) */}
      <section className="bg-[#102C29] text-[#F6F4EF] py-16 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          <div className="reveal-block flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-10">
            <div className="max-w-2xl">
              <div className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474]">
                Three.js · Étude volumétrique
              </div>
              <h2 className="mt-2 font-display text-[clamp(2.2rem,3.5vw,3.4rem)] leading-[1.06] font-medium text-white">
                {t.sections.threeDTitle}
              </h2>
            </div>
            <p className="max-w-md text-[13px] leading-relaxed text-[#BCC7C5]">
              {t.sections.threeDDisclaimer}
            </p>
          </div>

          <Suspense
            fallback={
              <div className="flex h-[460px] items-center justify-center border border-[#21403C] bg-[#0B1F1D] text-[13px] text-[#BCC7C5]">
                Chargement de la scène architecturale 3D...
              </div>
            }
          >
            <ArchitecturalExperience />
          </Suspense>
        </div>
      </section>

      {/* SECTION 9: Investissement immobilier */}
      <section className="bg-[#EDE9E0] border-b border-[#DDD8CE]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-16 sm:py-24 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="reveal-block lg:col-span-7">
            <div className="text-[12px] font-mono tracking-[0.05em] text-[#9A7C4F]">
              Investissement &amp; diaspora
            </div>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,3.5vw,3.4rem)] leading-[1.06] font-medium text-[#171A1D]">
              {t.sections.investTitle}
            </h2>
            <p className="mt-5 max-w-[54ch] text-[15px] leading-[1.7] text-[#4E5458]">
              {t.sections.investBody}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/investir"
                className="rounded-[2px] bg-[#102C29] px-6 py-3 text-[13px] font-semibold text-white hover:bg-[#173B37] transition-colors"
              >
                {t.sections.investCta}
              </Link>
              <Link
                to="/contact"
                className="rounded-[2px] border border-[#102C29] px-6 py-3 text-[13px] font-semibold text-[#102C29] hover:bg-white transition-colors"
              >
                {t.sections.investAdvisor}
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 aspect-[4/3] overflow-hidden bg-[#102C29]">
            <img
              src={SITE_MEDIA.immeubleCarrele}
              alt="Immeuble résidentiel — investissement immobilier au Cameroun"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="parallax-media h-[112%] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* SECTION 10: Parcours client en 4 étapes */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 py-16 sm:py-24 lg:px-10">
        <div className="reveal-block max-w-2xl mb-14">
          <div className="text-[12px] font-mono tracking-[0.05em] text-[#9A7C4F]">
            Méthodologie
          </div>
          <h2 className="mt-2 font-display text-[clamp(2.2rem,3.4vw,3.2rem)] leading-[1.06] font-medium text-[#171A1D]">
            {t.sections.processTitle}
          </h2>
        </div>

        <div className="journey-grid relative">
          <div className="hidden lg:block absolute top-[18px] left-0 right-0 h-[1px] bg-[#DDD8CE]" aria-hidden="true" />
          <div className="journey-progress hidden lg:block absolute top-[18px] left-0 right-0 h-[2px] bg-[#C4A474]" aria-hidden="true" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {JOURNEY_STEPS.map((s) => (
              <div key={s.index} className="reveal-block pt-2 lg:pt-10">
                <div className="font-mono text-[13px] text-[#9A7C4F]">{s.index}</div>
                <h3 className="mt-2 font-display text-[26px] leading-[1.12] font-medium text-[#171A1D]">
                  {s.title}
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[#565C60]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 11: Zones géographiques */}
      <section className="bg-[#FFFFFF] border-y border-[#DDD8CE]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-16 sm:py-24 lg:px-10">
          <div className="reveal-block max-w-2xl mb-12">
            <div className="text-[12px] font-mono tracking-[0.05em] text-[#9A7C4F]">
              Implantation locale
            </div>
            <h2 className="mt-2 font-display text-[clamp(2.2rem,3.4vw,3.2rem)] leading-[1.06] font-medium text-[#171A1D]">
              {t.sections.zonesTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SITE_CONFIG.zones.map((zone) => (
              <div key={zone.city} className="reveal-block border border-[#DDD8CE] bg-[#F6F4EF] p-7 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-[32px] font-medium text-[#102C29]">
                    {zone.city}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#565C60]">{zone.summary}</p>
                  <div className="mt-5 flex flex-wrap gap-x-2 gap-y-1.5 text-[12px] text-[#353A3E]">
                    {zone.neighborhoods.map((n, idx) => (
                      <span key={n}>
                        {n}
                        {idx < zone.neighborhoods.length - 1 ? ' ·' : ''}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  to={`/biens?city=${encodeURIComponent(zone.city)}`}
                  className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#102C29] hover:text-[#9A7C4F]"
                >
                  <span>Voir les biens à {zone.city}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 12: Espace propriétaires */}
      <section className="bg-[#102C29] text-white">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-16 sm:py-20 lg:px-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl">
            <div className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474]">
              Propriétaires &amp; bailleurs
            </div>
            <h2 className="mt-2 font-display text-[clamp(2.1rem,3.2vw,3.1rem)] leading-[1.06] font-medium">
              {t.sections.ownersTitle}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#C9D3D1]">
              {t.sections.ownersBody}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/confier-mon-bien?projet=estimer"
              className="rounded-[2px] border border-[#C4A474] px-6 py-3 text-[13px] font-semibold text-[#C4A474] hover:bg-[#C4A474] hover:text-[#102C29] transition-colors"
            >
              {t.sections.ownersEstimate}
            </Link>
            <Link
              to="/confier-mon-bien"
              className="rounded-[2px] bg-[#C4A474] px-6 py-3 text-[13px] font-semibold text-[#102C29] hover:bg-[#d2b587] transition-colors"
            >
              {t.sections.ownersSubmit}
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 13: Actualités et conseils */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 py-16 sm:py-24 lg:px-10">
        <div className="reveal-block flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <div className="text-[12px] font-mono tracking-[0.05em] text-[#9A7C4F]">
              Guides &amp; analyses
            </div>
            <h2 className="mt-2 font-display text-[clamp(2.2rem,3.4vw,3.2rem)] leading-[1.06] font-medium text-[#171A1D]">
              {t.sections.newsTitle}
            </h2>
          </div>
          <Link to="/actualites" className="nav-underline text-[13px] font-medium text-[#102C29]">
            Tous les articles
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {articles.map((art) => (
            <Link
              key={art.id}
              to={`/actualites/${art.slug}`}
              className="reveal-block group flex flex-col border border-[#DDD8CE] bg-white hover:border-[#C4A474] transition-colors"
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
              <div className="flex flex-1 flex-col p-6">
                <div className="text-[12px] text-[#565C60]">
                  <span className="text-[#9A7C4F] font-medium">{art.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{art.readTime}</span>
                </div>
                <h3 className="mt-2 font-display text-[24px] leading-[1.15] font-medium text-[#171A1D] group-hover:text-[#102C29]">
                  {art.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#565C60] line-clamp-2">
                  {art.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 14: FAQ accessible */}
      <section id="faq" className="scroll-mt-20 border-t border-[#DDD8CE] bg-[#EDE9E0]">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 py-16 sm:py-24 lg:px-10">
          <div className="reveal-block text-center mb-12">
            <div className="text-[12px] font-mono tracking-[0.05em] text-[#9A7C4F]">
              Informations pratiques
            </div>
            <h2 className="mt-2 font-display text-[clamp(2.1rem,3.3vw,3.1rem)] font-medium text-[#171A1D]">
              {t.sections.faqTitle}
            </h2>
          </div>

          <div className="divide-y divide-[#D6D0C4] border-y border-[#D6D0C4]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaq === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 py-5 text-left text-[15px] font-semibold text-[#171A1D] hover:text-[#102C29] cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#9A7C4F] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-[14px] leading-relaxed text-[#4E5458]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 15: Final CTA */}
      <section className="bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1100px] px-4 sm:px-6 py-16 sm:py-24 text-center lg:px-10">
          <h2 className="font-display text-[clamp(2rem,4vw,3.8rem)] leading-[1.06] font-medium text-[#102C29]">
            {t.sections.finalTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[#565C60]">
            {t.sections.finalBody}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4">
            <Link
              to="/rendez-vous"
              className="rounded-[2px] bg-[#C4A474] px-7 py-3.5 text-[13px] font-semibold text-[#102C29] hover:bg-[#d2b587] transition-colors"
            >
              Planifier une visite
            </Link>
            <Link
              to="/contact"
              className="rounded-[2px] bg-[#102C29] px-7 py-3.5 text-[13px] font-semibold text-white hover:bg-[#173B37] transition-colors"
            >
              {t.sections.finalContact}
            </Link>
            <a
              href={buildWhatsAppUrl(
                "Bonjour CODECIS Immobilier, je souhaite être accompagné(e) dans mon projet immobilier."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#102C29] px-7 py-3.5 text-[13px] font-semibold text-[#102C29] hover:bg-[#F6F4EF] transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#9A7C4F]" />
              <span>{t.sections.finalWhatsApp}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
