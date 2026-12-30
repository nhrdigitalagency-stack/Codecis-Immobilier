import { useSearchParams } from 'react-router-dom';
import { Building2, Clock, ShieldCheck, Video } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { PageMeta } from '../components/ui/PageMeta';
import { VisitScheduler } from '../components/booking/VisitScheduler';
import type { VisitMode } from '../types';

export default function AppointmentsPage() {
  const [params] = useSearchParams();
  const initialPropertyId = params.get('bien') || undefined;
  const modeParam = params.get('mode');
  const initialMode: VisitMode = modeParam === 'virtuelle' ? 'virtuelle' : 'physique';

  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta
        title="Prendre rendez-vous | Visite physique ou virtuelle | CODECIS Immobilier"
        description="Planifiez en ligne une visite physique accompagnée ou une visite virtuelle en direct (WhatsApp Vidéo, Google Meet, Zoom) avec CODECIS Immobilier au Cameroun."
      />

      <div className="bg-[#102C29] text-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474]">
            Prise de rendez-vous en ligne
          </div>
          <h1 className="mt-2 max-w-3xl font-display text-[clamp(2.1rem,4vw,3.6rem)] leading-[1.06] font-medium">
            Planifiez une visite physique ou virtuelle.
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] sm:text-[15px] leading-relaxed text-[#C9D3D1]">
            Choisissez le bien, le format adapté (sur place ou en vidéo pour la diaspora) et un
            créneau horaire à l’heure de Yaoundé &amp; Douala (WAT).
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 py-10 sm:py-14 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Scheduler main column */}
        <div className="lg:col-span-7 border border-[#DDD8CE] bg-[#EDE9E0] p-5 sm:p-8">
          <VisitScheduler initialPropertyId={initialPropertyId} initialMode={initialMode} />
        </div>

        {/* Helpful guidance sidebar */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="border border-[#DDD8CE] bg-white p-6">
            <h2 className="font-display text-[26px] font-medium text-[#102C29]">
              Deux façons de visiter
            </h2>
            <div className="mt-4 space-y-4 text-[13px] leading-relaxed text-[#4E5458]">
              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#9A7C4F]" />
                <div>
                  <strong className="text-[#171A1D]">Visite physique accompagnée</strong>
                  <p className="mt-0.5">
                    Un conseiller vous retrouve sur site ou à nos agences de Yaoundé (Mvog-Mbi) ou
                    Douala (Bonamoussadi). Pour Kribi, les déplacements sont confirmés au cas par cas.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Video className="mt-0.5 h-5 w-5 shrink-0 text-[#9A7C4F]" />
                <div>
                  <strong className="text-[#171A1D]">Visite virtuelle en direct</strong>
                  <p className="mt-0.5">
                    Parcours filmé en temps réel via WhatsApp Vidéo, Google Meet ou Zoom. Idéal si
                    vous résidez à l’étranger ou souhaitez présélectionner un bien à distance.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border border-[#DDD8CE] bg-white p-6 space-y-3 text-[13px] text-[#4E5458]">
            <div className="flex items-center gap-2 font-semibold text-[#102C29]">
              <Clock className="h-4 w-4 text-[#9A7C4F]" />
              <span>Horaires de visite</span>
            </div>
            <p>{SITE_CONFIG.hours}</p>
            <p className="text-[12px] text-[#7A8185]">
              Tous les créneaux affichés sont exprimés en heure locale du Cameroun (WAT / GMT+1).
            </p>
          </div>

          <div className="border border-[#DDD8CE] bg-[#102C29] p-6 text-[#DCE2E0] text-[13px] leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-white mb-2">
              <ShieldCheck className="h-4 w-4 text-[#C4A474]" />
              <span>Confirmation humaine obligatoire</span>
            </div>
            <p>
              Chaque créneau réservé est vérifié par notre équipe (disponibilité effective du bien,
              accès propriétaire, qualité réseau pour la visio) avant validation définitive.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
