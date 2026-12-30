import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatFCFA, getUtmSource } from '../lib/format';
import { dataService } from '../services/dataService';
import { PageMeta } from '../components/ui/PageMeta';

const INVEST_POLES = [
  { title: 'Investissement résidentiel', desc: 'Maisons, villas et appartements situés dans les secteurs résidentiels établis.' },
  { title: 'Investissement locatif', desc: 'Logements nus ou meublés ciblant une demande urbaine ou professionnelle régulière.' },
  { title: 'Acquisition de terrains', desc: 'Emprises foncières à sécuriser par vérification préalable du titre foncier et du bornage.' },
  { title: 'Immeubles de rapport', desc: 'Immeubles R+1 à R+3 permettant la mutualisation des loyers et la constitution patrimoniale.' },
  { title: 'Immobilier commercial', desc: 'Boutiques, bureaux et locaux professionnels sur les axes économiques de Yaoundé et Douala.' },
  { title: 'Investissement diaspora', desc: 'Accompagnement structuré à distance avec suivi documentaire et interlocuteurs locaux permanents.' },
];

export default function InvestPage() {
  // Simulator inputs (indicative values)
  const [price, setPrice] = useState(120000000);
  const [monthlyRent, setMonthlyRent] = useState(950000);
  const [annualCharges, setAnnualCharges] = useState(1200000);
  const [acquisitionFeesPct, setAcquisitionFeesPct] = useState(10);
  const [vacancyPct, setVacancyPct] = useState(8);

  // Form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState('');
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);

  const metrics = useMemo(() => {
    const grossAnnual = monthlyRent * 12;
    const effectiveAnnual = grossAnnual * (1 - vacancyPct / 100);
    const totalInvestment = price * (1 + acquisitionFeesPct / 100);
    const grossYield = price > 0 ? (grossAnnual / price) * 100 : 0;
    const netAnnual = effectiveAnnual - annualCharges;
    const netYield = totalInvestment > 0 ? (netAnnual / totalInvestment) * 100 : 0;
    return { grossAnnual, netAnnual, totalInvestment, grossYield, netYield };
  }, [price, monthlyRent, annualCharges, acquisitionFeesPct, vacancyPct]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErr('Veuillez renseigner votre nom et votre téléphone.');
      return;
    }
    setErr('');
    dataService.addLead({
      type: 'investissement',
      fullName: name.trim(),
      phone: phone.trim(),
      message: goal.trim() || 'Demande d’accompagnement investissement immobilier.',
      source: 'Site internet',
      utmSource: getUtmSource(),
    });
    setSent(true);
  };

  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta
        title="Investir au Cameroun | CODECIS Immobilier"
        description="Accompagnement des investisseurs locaux et de la diaspora, simulateur indicatif de rendement locatif."
      />

      <div className="bg-[#102C29] text-white py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474]">
            Patrimoine &amp; investissement
          </div>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.4rem,4.2vw,3.9rem)] leading-[1.04] font-medium">
            Investissez dans l’immobilier camerounais avec une vision durable.
          </h1>
        </div>
      </div>

      {/* Investment poles */}
      <section className="mx-auto max-w-[1400px] px-6 py-16 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#DDD8CE]">
          {INVEST_POLES.map((p, i) => (
            <div key={p.title} className="border-r border-b border-[#DDD8CE] bg-white p-7">
              <span className="font-mono text-[12px] text-[#9A7C4F]">0{i + 1}</span>
              <h2 className="mt-2 font-display text-[26px] font-medium text-[#102C29]">
                {p.title}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[#565C60]">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Indicative yield simulator */}
      <section className="border-y border-[#DDD8CE] bg-[#EDE9E0] py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="max-w-2xl mb-10">
            <div className="text-[12px] font-mono tracking-[0.05em] text-[#9A7C4F]">
              Outil d’aide à la décision
            </div>
            <h2 className="mt-2 font-display text-[36px] leading-[1.06] font-medium text-[#171A1D]">
              Simulateur indicatif de rendement locatif
            </h2>
            <p className="mt-2 text-[13px] text-[#565C60]">
              Les résultats ci-dessous sont purement indicatifs et ne constituent en aucun cas une
              garantie de rentabilité ni un conseil fiscal.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5 border border-[#DDD8CE] bg-white p-6 lg:p-8">
              <div>
                <label htmlFor="sim-price" className="block text-[12px] font-medium text-[#3B4044] mb-1.5">
                  Prix d’acquisition (FCFA)
                </label>
                <input
                  id="sim-price"
                  type="number"
                  min={0}
                  step={1000000}
                  value={price}
                  onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 font-mono text-[14px] tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="sim-rent" className="block text-[12px] font-medium text-[#3B4044] mb-1.5">
                  Loyer mensuel estimé (FCFA)
                </label>
                <input
                  id="sim-rent"
                  type="number"
                  min={0}
                  step={25000}
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 font-mono text-[14px] tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="sim-charges" className="block text-[12px] font-medium text-[#3B4044] mb-1.5">
                  Charges annuelles (FCFA)
                </label>
                <input
                  id="sim-charges"
                  type="number"
                  min={0}
                  step={100000}
                  value={annualCharges}
                  onChange={(e) => setAnnualCharges(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 font-mono text-[14px] tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="sim-fees" className="block text-[12px] font-medium text-[#3B4044] mb-1.5">
                  Frais d’acquisition (%)
                </label>
                <input
                  id="sim-fees"
                  type="number"
                  min={0}
                  max={30}
                  step={0.5}
                  value={acquisitionFeesPct}
                  onChange={(e) => setAcquisitionFeesPct(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 font-mono text-[14px] tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="sim-vac" className="block text-[12px] font-medium text-[#3B4044] mb-1.5">
                  Taux de vacance locative estimé : <strong className="font-mono">{vacancyPct}%</strong>
                </label>
                <input
                  id="sim-vac"
                  type="range"
                  min={0}
                  max={35}
                  step={1}
                  value={vacancyPct}
                  onChange={(e) => setVacancyPct(Number(e.target.value))}
                  className="w-full accent-[#102C29] cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#102C29] text-white p-7 lg:p-8 space-y-5">
              <div className="border-b border-[#21403C] pb-4">
                <div className="text-[12px] font-mono text-[#C4A474]">Revenu locatif brut annuel</div>
                <div className="mt-1 font-display text-[32px] tabular-nums">
                  {formatFCFA(metrics.grossAnnual)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 border-b border-[#21403C] pb-4">
                <div>
                  <div className="text-[11px] font-mono text-[#9AB0AC]">Rendement brut</div>
                  <div className="mt-1 font-mono text-[24px] text-[#C4A474] tabular-nums">
                    {metrics.grossYield.toFixed(2)} %
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono text-[#9AB0AC]">Rendement net estimé</div>
                  <div className="mt-1 font-mono text-[24px] text-white tabular-nums">
                    {metrics.netYield.toFixed(2)} %
                  </div>
                </div>
              </div>
              <div className="text-[12px] text-[#C9D3D1] space-y-1 tabular-nums">
                <div>Coût global estimé : {formatFCFA(Math.round(metrics.totalInvestment))}</div>
                <div>Revenu net annuel estimé : {formatFCFA(Math.round(metrics.netAnnual))}</div>
              </div>
              <Link
                to="/biens?category=Immeuble"
                className="inline-block w-full text-center rounded-[2px] bg-[#C4A474] py-3 text-[13px] font-semibold text-[#102C29] hover:bg-[#d2b587]"
              >
                Voir les immeubles disponibles
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Advisory form */}
      <section className="mx-auto max-w-[780px] px-6 py-20 lg:px-10">
        <h2 className="font-display text-[34px] font-medium text-[#102C29] text-center">
          Demander un accompagnement d’investissement
        </h2>
        {sent ? (
          <div className="mt-6 border border-[#C4A474] bg-white p-6 text-center text-[14px]">
            Votre demande a été enregistrée en mode démonstration dans l’interface d’administration.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4 border border-[#DDD8CE] bg-white p-7" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Nom complet *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3.5 py-2.5 text-[14px]"
              />
              <input
                type="tel"
                placeholder="Téléphone / WhatsApp *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3.5 py-2.5 text-[14px]"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Budget envisagé, ville ciblée et objectif patrimonial"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3.5 py-2.5 text-[14px] resize-none"
            />
            {err && <p className="text-[13px] text-[#9A342D]">{err}</p>}
            <button
              type="submit"
              className="w-full rounded-[2px] bg-[#102C29] py-3.5 text-[13px] font-semibold text-white hover:bg-[#173B37] cursor-pointer"
            >
              Parler à un conseiller
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
