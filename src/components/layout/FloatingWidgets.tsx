import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, Scale, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../../lib/format';
import { useUserLists } from '../../hooks/useUserLists';
import { dataService } from '../../services/dataService';

interface FloatingWidgetsProps {
  cookieModalOpen: boolean;
  onCloseCookies: () => void;
}

export function FloatingWidgets({ cookieModalOpen, onCloseCookies }: FloatingWidgetsProps) {
  const { compareIds, clearCompare, toasts, dismissToast } = useUserLists();
  const { pathname } = useLocation();
  const isPropertyDetail = /^\/biens\/.+/.test(pathname);

  const handleConsent = (choice: 'accepted' | 'refused') => {
    window.localStorage.setItem('codecis_cookie_consent', choice);
    onCloseCookies();
  };

  return (
    <>
      {/* Subtle toast stack */}
      {toasts.length > 0 && (
        <div className="fixed top-[84px] right-4 sm:right-5 z-50 flex flex-col gap-2 w-[min(320px,calc(100vw-2rem))]">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="flex items-center justify-between gap-3 rounded-[2px] border border-[#21403C] bg-[#102C29] px-4 py-3 text-[13px] text-[#F6F4EF]"
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#9AB0AC] hover:text-white cursor-pointer shrink-0"
                aria-label="Fermer la notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Compact compare bar when user selects properties */}
      {compareIds.length > 0 && (
        <div
          className={`fixed left-3 sm:left-5 z-40 flex items-center gap-2 sm:gap-3 rounded-[2px] border border-[#21403C] bg-[#102C29] px-3 sm:px-4 py-2 sm:py-2.5 text-[12px] text-[#F6F4EF] max-w-[calc(100vw-5.5rem)] sm:max-w-none ${
            isPropertyDetail ? 'bottom-[74px] lg:bottom-5' : 'bottom-4 sm:bottom-5'
          }`}
        >
          <Scale className="h-4 w-4 text-[#C4A474] shrink-0" />
          <span className="tabular-nums truncate">
            {compareIds.length} bien{compareIds.length > 1 ? 's' : ''}
            <span className="hidden sm:inline"> sélectionné{compareIds.length > 1 ? 's' : ''}</span>
          </span>
          <Link
            to="/comparer"
            className="rounded-[2px] bg-[#C4A474] px-2.5 sm:px-3 py-1 font-semibold text-[#102C29] hover:bg-[#d2b587] transition-colors whitespace-nowrap shrink-0"
          >
            Comparer
          </Link>
          <button
            type="button"
            onClick={clearCompare}
            className="text-[#9AB0AC] hover:text-white cursor-pointer shrink-0"
            aria-label="Vider le comparateur"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Non-intrusive WhatsApp button (hidden on mobile property detail where sticky bar provides it) */}
      <a
        href={buildWhatsAppUrl(
          "Bonjour CODECIS Immobilier, je souhaite échanger avec un conseiller au sujet d'un projet immobilier."
        )}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => dataService.trackEvent('whatsapp_click', { context: 'floating' })}
        className={`fixed bottom-4 sm:bottom-5 right-3 sm:right-5 z-40 items-center gap-2 rounded-[2px] border border-[#21403C] bg-[#102C29] px-3.5 sm:px-4 py-3 text-[12px] font-semibold text-[#F6F4EF] hover:border-[#C4A474] hover:text-[#C4A474] transition-colors ${
          isPropertyDetail ? 'hidden lg:inline-flex' : 'inline-flex'
        }`}
        aria-label="Discuter avec CODECIS sur WhatsApp"
      >
        <MessageCircle className="h-4 w-4 text-[#C4A474]" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {/* Cookie consent preferences modal (only opened on explicit user click) */}
      {cookieModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F1D]/70 p-4"
          onClick={onCloseCookies}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-title"
        >
          <div
            className="w-full max-w-[460px] border border-[#DDD8CE] bg-[#F6F4EF] p-6 text-[#171A1D]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="cookie-title" className="font-display text-[28px] font-medium">
              Gestion des cookies
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-[#565C60]">
              Les cookies techniques indispensables au fonctionnement (favoris, comparateur, langue)
              restent actifs. Les traceurs de mesure d’audience ne sont déclenchés qu’avec votre
              accord explicite.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleConsent('accepted')}
                className="flex-1 rounded-[2px] bg-[#102C29] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#173B37] cursor-pointer"
              >
                Accepter la mesure
              </button>
              <button
                type="button"
                onClick={() => handleConsent('refused')}
                className="flex-1 rounded-[2px] border border-[#171A1D] px-4 py-2.5 text-[13px] font-semibold text-[#171A1D] hover:bg-[#EDE9E0] cursor-pointer"
              >
                Refuser
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
