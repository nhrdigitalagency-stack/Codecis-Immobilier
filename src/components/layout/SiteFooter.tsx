import { Link } from 'react-router-dom';
import { RENT_CATEGORIES, SALE_CATEGORIES, SITE_CONFIG } from '../../config/site';
import { useI18n } from '../../i18n/I18nContext';
import type { Locale } from '../../types';

interface SiteFooterProps {
  onOpenCookies: () => void;
}

export function SiteFooter({ onOpenCookies }: SiteFooterProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <footer className="bg-[#102C29] text-[#F6F4EF] border-t border-[#21403C]">
      <div className="mx-auto max-w-[1400px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Administrative */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              className="font-display text-3xl font-semibold tracking-[0.09em] text-white"
            >
              CODECIS
            </Link>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-[#BCC7C5]">
              {SITE_CONFIG.legalName} — Agence immobilière créée en 2001 et agréée par l’État
              camerounais depuis le 19 mars 2004. Membre fondateur de l’ANAIC.
            </p>
            <div className="mt-5 space-y-1 font-mono text-[11px] leading-relaxed text-[#9AB0AC]">
              <div>Décision : {SITE_CONFIG.administrative.decision}</div>
              <div>Carte pro. : {SITE_CONFIG.administrative.professionalCard}</div>
              <div>RCCM : {SITE_CONFIG.administrative.tradeRegister}</div>
              <div>NUI : {SITE_CONFIG.administrative.taxpayerNumber}</div>
            </div>
          </div>

          {/* À louer */}
          <div className="lg:col-span-2">
            <h3 className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474] mb-4">
              {t.nav.forRent}
            </h3>
            <ul className="space-y-2 text-[13px] text-[#DCE2E0]">
              {RENT_CATEGORIES.slice(0, 7).map((item) => (
                <li key={item.label}>
                  <Link
                    to={`/biens?transaction=location&category=${encodeURIComponent(item.category)}${
                      item.furnished === 'true' ? '&furnished=true' : ''
                    }`}
                    className="hover:text-[#C4A474] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* À vendre & Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474] mb-4">
              {t.nav.forSale}
            </h3>
            <ul className="space-y-2 text-[13px] text-[#DCE2E0]">
              {SALE_CATEGORIES.map((item) => (
                <li key={item.label}>
                  <Link
                    to={`/biens?transaction=vente&category=${encodeURIComponent(item.category)}`}
                    className="hover:text-[#C4A474] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474] mt-6 mb-3">
              Plateforme
            </h3>
            <ul className="space-y-2 text-[13px] text-[#DCE2E0]">
              <li><Link to="/services" className="hover:text-[#C4A474]">{t.nav.services}</Link></li>
              <li><Link to="/investir" className="hover:text-[#C4A474]">{t.nav.invest}</Link></li>
              <li><Link to="/agence" className="hover:text-[#C4A474]">{t.nav.agency}</Link></li>
              <li><Link to="/rendez-vous" className="hover:text-[#C4A474]">{t.nav.appointments}</Link></li>
              <li><Link to="/actualites" className="hover:text-[#C4A474]">{t.nav.news}</Link></li>
              <li><Link to="/admin" className="hover:text-[#C4A474] text-[#9AB0AC]">Administration</Link></li>
            </ul>
          </div>

          {/* Agencies */}
          <div className="lg:col-span-4 space-y-6">
            {SITE_CONFIG.agencies.map((agency) => (
              <div key={agency.id}>
                <h3 className="text-[13px] font-semibold text-white">{agency.label}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#BCC7C5]">
                  {agency.address}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px] text-[#E6E2DA] tabular-nums">
                  {agency.phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/\s+/g, '')}`}
                      className="hover:text-[#C4A474] transition-colors"
                    >
                      {phone}
                    </a>
                  ))}
                </div>
              </div>
            ))}
            <div className="text-[12px] text-[#9AB0AC] space-y-1">
              <div>{SITE_CONFIG.hours}</div>
              <div>
                <a href={`mailto:${SITE_CONFIG.primaryEmail}`} className="text-[#C4A474] hover:underline">
                  {SITE_CONFIG.primaryEmail}
                </a>{' '}
                · {SITE_CONFIG.secondaryEmail}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom legal row */}
        <div className="mt-14 flex flex-col gap-4 border-t border-[#21403C] pt-6 text-[12px] text-[#9AB0AC] lg:flex-row lg:items-center lg:justify-between">
          <div>
            © {new Date().getFullYear()} {SITE_CONFIG.legalName}. Tous droits réservés.
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/mentions-legales" className="hover:text-white transition-colors">
              Mentions légales
            </Link>
            <Link to="/confidentialite" className="hover:text-white transition-colors">
              Politique de confidentialité
            </Link>
            <Link to="/cgu" className="hover:text-white transition-colors">
              Conditions générales
            </Link>
            <button
              type="button"
              onClick={onOpenCookies}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Gestion des cookies
            </button>
            <div className="inline-flex items-center gap-1 border-l border-[#21403C] pl-4 font-mono">
              {(['fr', 'en', 'es'] as Locale[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  className={`px-1.5 uppercase cursor-pointer ${
                    locale === l ? 'text-[#C4A474] font-semibold' : 'hover:text-white'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
