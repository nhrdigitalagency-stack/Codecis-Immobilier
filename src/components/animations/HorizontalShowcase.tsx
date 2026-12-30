import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import type { PropertyRecord } from '../../types';
import { PropertyCard } from '../properties/PropertyCard';
import { useI18n } from '../../i18n/I18nContext';

gsap.registerPlugin(ScrollTrigger);

interface HorizontalShowcaseProps {
  properties: PropertyRecord[];
}

export function HorizontalShowcase({ properties }: HorizontalShowcaseProps) {
  const { t } = useI18n();
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 120);

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${getScrollAmount()}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
    });

    return () => mm.revert();
  }, [properties.length]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#F6F4EF] border-y border-[#DDD8CE] py-20 lg:py-0 lg:min-h-screen lg:flex lg:flex-col lg:justify-center"
    >
      <div className="mx-auto w-full max-w-[1400px] px-6 lg:px-10 mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <div className="text-[12px] font-mono tracking-[0.05em] text-[#9A7C4F]">
            Sélection patrimoniale
          </div>
          <h2 className="mt-2 font-display text-[clamp(2.2rem,3.6vw,3.4rem)] leading-[1.05] font-medium text-[#171A1D]">
            {t.sections.showcaseTitle}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#565C60] max-w-[54ch]">
            {t.sections.showcaseDesc}
          </p>
        </div>

        <Link
          to="/biens"
          className="inline-flex items-center gap-2 rounded-[2px] border border-[#102C29] px-5 py-2.5 text-[13px] font-semibold text-[#102C29] hover:bg-[#102C29] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <span>{t.sections.seeAllProperties}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Track: Pinned horizontal scroll on desktop, smooth touch swipe on mobile */}
      <div className="overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory lg:snap-none px-4 sm:px-6 lg:px-10">
        <div
          ref={trackRef}
          className="flex gap-5 sm:gap-6 lg:gap-8 w-max pr-4 sm:pr-6 lg:pr-24"
        >
          {properties.map((property) => (
            <div
              key={property.id}
              className="snap-start w-[85vw] max-w-[420px] sm:w-[390px] lg:w-[420px] shrink-0"
            >
              <PropertyCard property={property} />
            </div>
          ))}

          {/* End card CTA */}
          <Link
            to="/biens"
            className="snap-start w-[78vw] max-w-[320px] sm:w-[320px] shrink-0 flex flex-col justify-between border border-[#21403C] bg-[#102C29] p-6 sm:p-8 text-[#F6F4EF] hover:border-[#C4A474] transition-colors"
          >
            <span className="font-mono text-[12px] text-[#C4A474]">Catalogue complet</span>
            <div>
              <h3 className="font-display text-[28px] sm:text-[32px] leading-[1.1] font-medium text-white">
                Accéder à l’ensemble des annonces et filtres
              </h3>
              <div className="mt-6 inline-flex items-center gap-2 text-[13px] font-semibold text-[#C4A474]">
                <span>{t.sections.seeAllProperties}</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
