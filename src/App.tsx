import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { I18nProvider } from './i18n/I18nContext';
import { UserListsProvider } from './hooks/useUserLists';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/SiteFooter';
import { FloatingWidgets } from './components/layout/FloatingWidgets';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import ServicesPage from './pages/ServicesPage';
import InvestPage from './pages/InvestPage';
import SubmitPropertyPage from './pages/SubmitPropertyPage';
import AgencyPage from './pages/AgencyPage';
import NewsPage from './pages/NewsPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import ContactPage from './pages/ContactPage';
import AppointmentsPage from './pages/AppointmentsPage';
import FavoritesPage from './pages/FavoritesPage';
import ComparePage from './pages/ComparePage';
import AdminPage from './pages/AdminPage';
import {
  LegalMentionsPage,
  NotFoundPage,
  PrivacyPage,
  TermsPage,
} from './pages/LegalPages';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function LegacyPropertyRedirect() {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={slug ? `/biens/${encodeURIComponent(slug)}` : '/biens'} replace />;
}

export default function App() {
  const [cookieModalOpen, setCookieModalOpen] = useState(false);

  return (
    <I18nProvider>
      <UserListsProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="flex min-h-screen flex-col bg-[#F6F4EF] text-[#171A1D]">
            <SiteHeader />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/biens" element={<CatalogPage />} />
                <Route path="/biens/:slug" element={<PropertyDetailPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/investir" element={<InvestPage />} />
                <Route path="/confier-mon-bien" element={<SubmitPropertyPage />} />
                <Route path="/agence" element={<AgencyPage />} />
                <Route path="/actualites" element={<NewsPage />} />
                <Route path="/actualites/:slug" element={<ArticleDetailPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/rendez-vous" element={<AppointmentsPage />} />
                <Route path="/favoris" element={<FavoritesPage />} />
                <Route path="/comparer" element={<ComparePage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/mentions-legales" element={<LegalMentionsPage />} />
                <Route path="/confidentialite" element={<PrivacyPage />} />
                <Route path="/cgu" element={<TermsPage />} />
                {/* Redirections des anciennes URL WordPress / PHP v1 */}
                <Route path="/louer" element={<Navigate to="/biens?transaction=location" replace />} />
                <Route path="/acheter" element={<Navigate to="/biens?transaction=vente" replace />} />
                <Route path="/status/a-louer" element={<Navigate to="/biens?transaction=location" replace />} />
                <Route path="/status/a-vendre" element={<Navigate to="/biens?transaction=vente" replace />} />
                <Route path="/vendre" element={<Navigate to="/confier-mon-bien?projet=vendre" replace />} />
                <Route path="/gerer" element={<Navigate to="/confier-mon-bien?projet=gerer" replace />} />
                <Route path="/a-propos" element={<Navigate to="/agence" replace />} />
                <Route path="/faq" element={<Navigate to="/#faq" replace />} />
                <Route path="/mentions" element={<Navigate to="/mentions-legales" replace />} />
                <Route path="/bien/:slug" element={<LegacyPropertyRedirect />} />
                <Route path="/property/:slug" element={<LegacyPropertyRedirect />} />
                <Route path="/en" element={<Navigate to="/" replace />} />
                <Route path="/en/codecis-en" element={<Navigate to="/" replace />} />
                <Route path="/en/rent" element={<Navigate to="/biens?transaction=location" replace />} />
                <Route path="/en/buy" element={<Navigate to="/biens?transaction=vente" replace />} />
                <Route path="/en/properties" element={<Navigate to="/biens" replace />} />
                <Route path="/en/property/:slug" element={<LegacyPropertyRedirect />} />
                <Route path="/en/sell" element={<Navigate to="/confier-mon-bien?projet=vendre" replace />} />
                <Route path="/en/manage" element={<Navigate to="/confier-mon-bien?projet=gerer" replace />} />
                <Route path="/en/invest" element={<Navigate to="/investir" replace />} />
                <Route path="/en/about" element={<Navigate to="/agence" replace />} />
                <Route path="/en/faq" element={<Navigate to="/#faq" replace />} />
                <Route path="/en/contact" element={<Navigate to="/contact" replace />} />
                <Route path="/en/legal-notice" element={<Navigate to="/mentions-legales" replace />} />
                <Route path="/en/privacy" element={<Navigate to="/confidentialite" replace />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <SiteFooter onOpenCookies={() => setCookieModalOpen(true)} />
            <FloatingWidgets
              cookieModalOpen={cookieModalOpen}
              onCloseCookies={() => setCookieModalOpen(false)}
            />
          </div>
        </BrowserRouter>
      </UserListsProvider>
    </I18nProvider>
  );
}
