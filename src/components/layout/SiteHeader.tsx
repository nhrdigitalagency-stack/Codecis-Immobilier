import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Heart, Menu, X } from 'lucide-react';
import { RENT_CATEGORIES, SALE_CATEGORIES, SITE_CONFIG } from '../../config/site';
import { useI18n } from '../../i18n/I18nContext';
import { useUserLists } from '../../hooks/useUserLists';
import type { Locale } from '../../types';

const LOCALES: Locale[] = ['fr', 'en', 'es'];

export function SiteHeader() {
  const { locale, setLocale, t } = useI18n();
  const { favorites } = useUserLists();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const useDarkSurface = !isHome || scrolled || megaOpen || mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        useDarkSurface
          ? 'bg-[#102C29] border-b border-[#21403C] text-[#F6F4EF]'
          : 'bg-gradient-to-b from-[#0B1F1D]/80 to-transparent border-b border-transparent text-[#F6F4EF]'
      }`}
      onMouseLeave={() => setMegaOpen(false)}
    >
      <div className="mx-auto flex h-[74px] max-w-[1400px] items-center justify-between gap-3 xl:gap-6 px-4 sm:px-5 lg:px-8 xl:px-10">
        {/* Wordmark */}
        <Link
          to="/"
          className="flex flex-col leading-none whitespace-nowrap shrink-0 focus-visible:outline-none"
          aria-label={SITE_CONFIG.brandName}
        >
          <span className="font-display text-[24px] sm:text-[26px] font-semibold tracking-[0.09em] text-[#FFFFFF]">
            CODECIS
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-[12.5px] xl:text-[13px] font-medium tracking-[0.02em] text-[#E6E2DA]"
          aria-label="Navigation principale"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-underline whitespace-nowrap shrink-0 transition-colors ${
                isActive ? 'text-[#C4A474]' : 'hover:text-white'
              }`
            }
          >
            {t.nav.home}
          </NavLink>

          {/* Mega-menu trigger */}
          <div className="relative" onMouseEnter={() => setMegaOpen(true)}>
            <button
              type="button"
              onClick={() => setMegaOpen((v) => !v)}
              aria-expanded={megaOpen}
              className={`nav-underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                location.pathname.startsWith('/biens')
                  ? 'text-[#C4A474]'
                  : 'hover:text-white'
              }`}
            >
              <span>{t.nav.properties}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${megaOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <NavLink
            to="/services"
            className={({ isActive }) =>
              `nav-underline whitespace-nowrap shrink-0 transition-colors ${
                isActive ? 'text-[#C4A474]' : 'hover:text-white'
              }`
            }
          >
            {t.nav.services}
          </NavLink>

          <NavLink
            to="/investir"
            className={({ isActive }) =>
              `nav-underline whitespace-nowrap shrink-0 transition-colors ${
                isActive ? 'text-[#C4A474]' : 'hover:text-white'
              }`
            }
          >
            {t.nav.invest}
          </NavLink>

          <NavLink
            to="/agence"
            className={({ isActive }) =>
              `nav-underline whitespace-nowrap shrink-0 transition-colors ${
                isActive ? 'text-[#C4A474]' : 'hover:text-white'
              }`
            }
          >
            {t.nav.agency}
          </NavLink>

          <NavLink
            to="/rendez-vous"
            className={({ isActive }) =>
              `nav-underline whitespace-nowrap shrink-0 transition-colors ${
                isActive ? 'text-[#C4A474]' : 'hover:text-white'
              }`
            }
          >
            {t.nav.appointments}
          </NavLink>

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `nav-underline whitespace-nowrap shrink-0 transition-colors ${
                isActive ? 'text-[#C4A474]' : 'hover:text-white'
              }`
            }
          >
            {t.nav.contact}
          </NavLink>
        </nav>

        {/* Right utilities */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Language selector */}
          <div
            className="hidden xl:flex items-center border border-[#2C4E49] rounded-[2px] overflow-hidden text-[11px] font-mono"
            role="group"
            aria-label="Sélection de la langue"
          >
            {LOCALES.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLocale(l)}
                className={`px-2 py-1 uppercase transition-colors cursor-pointer ${
                  locale === l
                    ? 'bg-[#C4A474] text-[#102C29] font-semibold'
                    : 'text-[#C9D3D1] hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <Link
            to="/favoris"
            className="relative inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-[2px] border border-[#2C4E49] text-[#E6E2DA] hover:border-[#C4A474] hover:text-[#C4A474] transition-colors shrink-0"
            aria-label={`${t.nav.favorites} (${favorites.length})`}
            title={t.nav.favorites}
          >
            <Heart className="h-4 w-4" />
            {favorites.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C4A474] px-1 font-mono text-[10px] font-semibold text-[#102C29] tabular-nums">
                {favorites.length}
              </span>
            )}
          </Link>

          <Link
            to="/confier-mon-bien"
            className="hidden md:inline-flex items-center justify-center rounded-[2px] bg-[#C4A474] px-3.5 xl:px-4 py-2 text-[12px] font-semibold tracking-[0.02em] text-[#102C29] hover:bg-[#d2b587] transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.submitProperty}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#2C4E49] text-white cursor-pointer"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mega-menu for Nos biens */}
      {megaOpen && (
        <div className="hidden lg:block border-t border-[#21403C] bg-[#0D2522] text-[#F6F4EF]">
          <div className="mx-auto grid max-w-[1400px] grid-cols-12 gap-10 px-10 py-8">
            <div className="col-span-5">
              <div className="text-[11px] font-mono tracking-[0.06em] text-[#C4A474] mb-4">
                {t.nav.forRent}
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[14px]">
                {RENT_CATEGORIES.map((item) => (
                  <Link
                    key={item.label}
                    to={`/biens?transaction=location&category=${encodeURIComponent(item.category)}${
                      item.furnished === 'true' ? '&furnished=true' : ''
                    }`}
                    className="text-[#DCE2E0] hover:text-[#C4A474] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="col-span-3 border-l border-[#21403C] pl-8">
              <div className="text-[11px] font-mono tracking-[0.06em] text-[#C4A474] mb-4">
                {t.nav.forSale}
              </div>
              <div className="flex flex-col gap-2.5 text-[14px]">
                {SALE_CATEGORIES.map((item) => (
                  <Link
                    key={item.label}
                    to={`/biens?transaction=vente&category=${encodeURIComponent(item.category)}`}
                    className="text-[#DCE2E0] hover:text-[#C4A474] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="col-span-4 border-l border-[#21403C] pl-8 flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-mono tracking-[0.06em] text-[#C4A474] mb-3">
                  Accès rapide
                </div>
                <p className="text-[13px] leading-relaxed text-[#BCC7C5]">
                  Explorez l’ensemble du catalogue filtrable par ville (Yaoundé, Douala, Kribi),
                  quartier, budget et disponibilité.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-4 text-[13px]">
                <Link
                  to="/biens"
                  className="rounded-[2px] bg-[#C4A474] px-4 py-2 font-semibold text-[#102C29] hover:bg-[#d2b587] transition-colors"
                >
                  {t.nav.viewAll}
                </Link>
                <Link
                  to="/comparer"
                  className="inline-flex items-center text-[#E6E2DA] hover:text-[#C4A474] transition-colors"
                >
                  Comparateur
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile full-screen menu */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[74px] bottom-0 z-50 overflow-y-auto bg-[#102C29] px-6 py-8 border-t border-[#21403C]">
          <nav className="flex flex-col divide-y divide-[#21403C]">
            {[
              { to: '/', label: t.nav.home },
              { to: '/biens', label: t.nav.properties },
              { to: '/services', label: t.nav.services },
              { to: '/investir', label: t.nav.invest },
              { to: '/agence', label: t.nav.agency },
              { to: '/actualites', label: t.nav.news },
              { to: '/rendez-vous', label: t.nav.appointments },
              { to: '/contact', label: t.nav.contact },
              { to: '/favoris', label: `${t.nav.favorites} (${favorites.length})` },
              { to: '/comparer', label: 'Comparateur' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="py-3.5 sm:py-4 font-display text-[24px] sm:text-[26px] text-[#F6F4EF] hover:text-[#C4A474] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-6 flex items-center gap-2">
            {LOCALES.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLocale(l)}
                className={`px-3 py-1.5 text-[12px] font-mono uppercase rounded-[2px] border cursor-pointer ${
                  locale === l
                    ? 'border-[#C4A474] bg-[#C4A474] text-[#102C29] font-semibold'
                    : 'border-[#2C4E49] text-[#DCE2E0]'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <Link
            to="/confier-mon-bien"
            className="mt-6 block w-full rounded-[2px] bg-[#C4A474] px-5 py-3.5 text-center text-[14px] font-semibold text-[#102C29]"
          >
            {t.nav.submitProperty}
          </Link>
        </div>
      )}
    </header>
  );
}
