import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/site';
import { PageMeta } from '../components/ui/PageMeta';

export function LegalMentionsPage() {
  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta title="Mentions légales | CODECIS Immobilier" description="Mentions légales de CODECIS SARL." />
      <div className="mx-auto max-w-[900px] px-6 py-16 space-y-6 text-[15px] leading-relaxed text-[#3B4044]">
        <h1 className="font-display text-[44px] font-medium text-[#102C29]">Mentions légales</h1>
        <p><strong>Raison sociale :</strong> {SITE_CONFIG.legalName} ({SITE_CONFIG.brandName})</p>
        <p><strong>Décision d’agrément :</strong> {SITE_CONFIG.administrative.decision}</p>
        <p><strong>Carte professionnelle :</strong> {SITE_CONFIG.administrative.professionalCard}</p>
        <p><strong>Registre du commerce :</strong> {SITE_CONFIG.administrative.tradeRegister}</p>
        <p><strong>Numéro de contribuable :</strong> {SITE_CONFIG.administrative.taxpayerNumber}</p>
        <p><strong>Siège social :</strong> {SITE_CONFIG.agencies[0].address}, {SITE_CONFIG.administrative.poBox}</p>
        <p><strong>Contact :</strong> {SITE_CONFIG.primaryEmail} — {SITE_CONFIG.phones.primary}</p>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta title="Politique de confidentialité | CODECIS" description="Protection des données personnelles." />
      <div className="mx-auto max-w-[900px] px-6 py-16 space-y-5 text-[15px] leading-relaxed text-[#3B4044]">
        <h1 className="font-display text-[44px] font-medium text-[#102C29]">Politique de confidentialité</h1>
        <p>
          Les données transmises via les formulaires de contact, de visite ou de dépôt de bien sont
          utilisées exclusivement par {SITE_CONFIG.legalName} pour répondre à votre demande.
        </p>
        <p>
          En mode démonstration sans backend Supabase connecté, les données saisies restent
          stockées localement dans votre navigateur. Pour toute demande d’accès ou de suppression,
          écrivez à {SITE_CONFIG.primaryEmail}.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta title="Conditions générales | CODECIS" description="Conditions générales d'utilisation." />
      <div className="mx-auto max-w-[900px] px-6 py-16 space-y-5 text-[15px] leading-relaxed text-[#3B4044]">
        <h1 className="font-display text-[44px] font-medium text-[#102C29]">Conditions générales</h1>
        <p>
          Les annonces affichées sur le site sont communiquées à titre indicatif et sous réserve de
          disponibilité et de confirmation finale des caractéristiques et prix en agence.
        </p>
        <p>
          Les simulations de rendement locatif et les illustrations 3D architecturales ne
          constituent ni une offre contractuelle ni une garantie de rentabilité.
        </p>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="pt-[74px] min-h-[75vh] flex flex-col items-center justify-center bg-[#F6F4EF] px-6 text-center">
      <PageMeta title="Page introuvable | CODECIS Immobilier" description="Page 404." noIndex />
      <span className="font-mono text-[13px] text-[#9A7C4F]">404</span>
      <h1 className="mt-2 font-display text-[48px] leading-tight font-medium text-[#102C29]">
        Page introuvable
      </h1>
      <p className="mt-3 max-w-md text-[14px] text-[#565C60]">
        L’adresse demandée n’existe pas ou a été déplacée.
      </p>
      <Link
        to="/"
        className="mt-7 rounded-[2px] bg-[#102C29] px-6 py-3 text-[13px] font-semibold text-white hover:bg-[#173B37]"
      >
        Retour à l’accueil
      </Link>
    </div>
  );
}
