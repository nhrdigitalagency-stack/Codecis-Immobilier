import { useState } from 'react';
import { Download, Plus, ShieldAlert, Trash2, Upload } from 'lucide-react';
import { dataService, isSupabaseConfigured } from '../services/dataService';
import {
  exportPropertiesToCsv,
  formatAppointmentDateFr,
  formatFCFA,
  formatPropertyStatus,
  formatVirtualPlatform,
  slugify,
} from '../lib/format';
import { useUserLists } from '../hooks/useUserLists';
import { PageMeta } from '../components/ui/PageMeta';
import type {
  AppointmentRecord,
  AppointmentStatus,
  LeadRecord,
  OwnerSubmissionRecord,
  PropertyCategory,
  PropertyRecord,
  PropertyStatus,
} from '../types';

type Tab = 'overview' | 'properties' | 'appointments' | 'leads' | 'submissions';

export default function AdminPage() {
  const { notify } = useUserLists();
  const [tab, setTab] = useState<Tab>('overview');
  const [properties, setProperties] = useState<PropertyRecord[]>(() => dataService.getProperties());
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() => dataService.getAppointments());
  const [leads, setLeads] = useState<LeadRecord[]>(() => dataService.getLeads());
  const [submissions, setSubmissions] = useState<OwnerSubmissionRecord[]>(() => dataService.getSubmissions());

  // New property quick form
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCity, setNewCity] = useState('Yaoundé');
  const [newNeigh, setNewNeigh] = useState('');
  const [newCat, setNewCat] = useState<PropertyCategory>('Appartement');
  const [newTx, setNewTx] = useState<'vente' | 'location'>('vente');
  const [newPrice, setNewPrice] = useState('0');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const publishedCount = properties.filter((p) => p.status !== 'brouillon' && p.status !== 'archive').length;
  const availableCount = properties.filter((p) => p.status === 'disponible').length;
  const closedCount = properties.filter((p) => p.status === 'vendu' || p.status === 'loue').length;
  const pendingSubs = submissions.filter((s) => s.status === 'en_attente').length;

  const handleAddProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const id = `prop-${Date.now()}`;
    const ref = `COD-${newCity.slice(0, 3).toUpperCase()}-${String(properties.length + 1).padStart(3, '0')}`;
    const item: PropertyRecord = {
      id,
      reference: ref,
      slug: `${slugify(newTitle)}-${Date.now().toString().slice(-4)}`,
      title: newTitle.trim(),
      transactionType: newTx,
      category: newCat,
      price: Math.max(0, Number(newPrice) || 0),
      currency: 'FCFA',
      billingPeriod: newTx === 'vente' ? 'total' : 'a_confirmer',
      city: newCity,
      neighborhood: newNeigh.trim() || 'À confirmer',
      surface: null,
      rooms: null,
      bedrooms: null,
      bathrooms: null,
      furnished: null,
      status: 'brouillon',
      featured: false,
      publishedAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      description: 'Annonce créée depuis l’interface d’administration. Compléter les informations vérifiées avant publication.',
      features: ['À compléter'],
      isIllustrationImage: false,
      blueprintVariant: newCat === 'Immeuble' ? 'building' : newCat === 'Villa' ? 'villa' : 'apartment',
      verificationNote: 'En attente de vérification administrative.',
    };
    setProperties(dataService.upsertProperty(item));
    setAdding(false);
    setNewTitle('');
    setNewNeigh('');
    setNewPrice('0');
    notify(`Bien créé en brouillon (${ref}).`);
  };

  const handleStatusChange = (id: string, status: PropertyStatus) => {
    const target = properties.find((p) => p.id === id);
    if (!target) return;
    setProperties(dataService.upsertProperty({ ...target, status }));
  };

  const handleToggleFeatured = (id: string) => {
    const target = properties.find((p) => p.id === id);
    if (!target) return;
    setProperties(dataService.upsertProperty({ ...target, featured: !target.featured }));
  };

  const handleDelete = (id: string) => {
    setProperties(dataService.deleteProperty(id));
    setConfirmDeleteId(null);
    notify('Annonce supprimée.');
  };

  const handleExportCsv = () => {
    const csv = exportPropertiesToCsv(properties);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codecis-biens-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Export CSV généré.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error('Le JSON doit être un tableau de biens.');
        const merged = [...parsed, ...properties];
        dataService.saveProperties(merged);
        setProperties(merged);
        notify(`${parsed.length} entrée(s) importée(s).`);
      } catch {
        notify('Format JSON invalide.');
      }
    };
    reader.readAsText(file);
  };

  const handleValidateSubmission = (sub: OwnerSubmissionRecord) => {
    const draft: PropertyRecord = {
      id: `prop-sub-${sub.id}`,
      reference: `COD-SUB-${Date.now().toString().slice(-3)}`,
      slug: `${slugify(`${sub.category}-${sub.city}-${sub.neighborhood}`)}-${Date.now().toString().slice(-4)}`,
      title: `${sub.category} — ${sub.neighborhood}, ${sub.city}`,
      transactionType: sub.projectType === 'louer' ? 'location' : 'vente',
      category: (sub.category as PropertyCategory) || 'Villa',
      price: Number(String(sub.desiredPrice || '').replace(/[^\d]/g, '')) || 0,
      currency: 'FCFA',
      billingPeriod: sub.projectType === 'louer' ? 'a_confirmer' : 'total',
      city: sub.city,
      neighborhood: sub.neighborhood,
      surface: Number(sub.surface) || null,
      rooms: Number(sub.rooms) || null,
      bedrooms: null,
      bathrooms: null,
      furnished: null,
      status: 'brouillon',
      featured: false,
      publishedAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      description: sub.description,
      features: ['Dossier issu d’une soumission propriétaire à vérifier'],
      isIllustrationImage: false,
      blueprintVariant: 'villa',
      verificationNote: `Soumis par ${sub.fullName} — non publié automatiquement.`,
    };
    setProperties(dataService.upsertProperty(draft));
    setSubmissions(dataService.updateSubmissionStatus(sub.id, 'valide'));
    notify('Dossier converti en brouillon (non publié).');
  };

  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta title="Administration | CODECIS Immobilier" description="Console d'administration CODECIS." noIndex />

      <div className="bg-[#102C29] text-white py-10 border-b border-[#21403C]">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono tracking-[0.06em] text-[#C4A474]">
                Espace administrateur
              </div>
              <h1 className="mt-1 font-display text-[36px] font-medium">
                Pilotage CODECIS Immobilier
              </h1>
            </div>
            {!isSupabaseConfigured && (
              <div className="flex items-start gap-2.5 max-w-md border border-[#C4A474]/60 bg-[#0B1F1D] p-3 text-[12px] text-[#E6E2DA]">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#C4A474] mt-0.5" />
                <span>
                  <strong>Mode démonstration local :</strong> l’authentification forte, les rôles et
                  les politiques RLS s’activent dès la connexion à Supabase (voir{' '}
                  <code className="font-mono text-[#C4A474]">supabase/migrations/</code>).
                </span>
              </div>
            )}
          </div>

          <div className="mt-7 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'overview', label: 'Tableau de bord' },
                { id: 'properties', label: `Biens (${properties.length})` },
                { id: 'appointments', label: `Rendez-vous (${appointments.length})` },
                { id: 'leads', label: `Prospects (${leads.length})` },
                { id: 'submissions', label: `Soumissions (${pendingSubs})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2 text-[12px] font-semibold rounded-[2px] cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  tab === item.id
                    ? 'bg-[#C4A474] text-[#102C29]'
                    : 'border border-[#2C4E49] text-[#DCE2E0] hover:border-[#C4A474]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8 sm:py-10 lg:px-10">
        {tab === 'overview' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
            {[
              { label: 'Biens publiés', value: publishedCount },
              { label: 'Biens disponibles', value: availableCount },
              { label: 'Vendus / Loués', value: closedCount },
              { label: 'Rendez-vous planifiés', value: appointments.length },
              { label: 'Prospects reçus', value: leads.length },
            ].map((kpi) => (
              <div key={kpi.label} className="border border-[#DDD8CE] bg-white p-5 sm:p-6">
                <div className="text-[12px] text-[#565C60]">{kpi.label}</div>
                <div className="mt-2 font-display text-[38px] sm:text-[42px] leading-none font-medium text-[#102C29] tabular-nums">
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'properties' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setAdding((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#102C29] px-4 py-2 text-[12px] font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Ajouter un bien</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#102C29] bg-white px-4 py-2 text-[12px] font-semibold text-[#102C29] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Exporter CSV</span>
                </button>
                <label className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#DDD8CE] bg-white px-4 py-2 text-[12px] font-semibold text-[#171A1D] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Importer JSON</span>
                  <input type="file" accept="application/json" onChange={handleImportJson} className="sr-only" />
                </label>
              </div>
            </div>

            {adding && (
              <form onSubmit={handleAddProperty} className="grid grid-cols-1 sm:grid-cols-6 gap-3 border border-[#DDD8CE] bg-[#EDE9E0] p-5">
                <input
                  type="text"
                  placeholder="Titre du bien *"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="sm:col-span-2 rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Ville"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Quartier"
                  value={newNeigh}
                  onChange={(e) => setNewNeigh(e.target.value)}
                  className="rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[13px]"
                />
                <input
                  type="number"
                  placeholder="Prix FCFA"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="rounded-[2px] border border-[#DDD8CE] bg-white px-3 py-2 text-[13px] font-mono"
                />
                <button
                  type="submit"
                  className="rounded-[2px] bg-[#C4A474] px-4 py-2 text-[12px] font-semibold text-[#102C29] cursor-pointer"
                >
                  Créer (brouillon)
                </button>
                <div className="sm:col-span-6 flex gap-3 text-[12px]">
                  <select
                    value={newTx}
                    onChange={(e) => setNewTx(e.target.value as 'vente' | 'location')}
                    className="rounded-[2px] border border-[#DDD8CE] bg-white px-2.5 py-1.5"
                  >
                    <option value="vente">Vente</option>
                    <option value="location">Location</option>
                  </select>
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as PropertyCategory)}
                    className="rounded-[2px] border border-[#DDD8CE] bg-white px-2.5 py-1.5"
                  >
                    {['Villa', 'Appartement', 'Studio', 'Immeuble', 'Terrain', 'Bureau', 'Boutique', 'Campement'].map(
                      (c) => (
                        <option key={c} value={c}>{c}</option>
                      )
                    )}
                  </select>
                </div>
              </form>
            )}

            <div className="overflow-x-auto border border-[#DDD8CE] bg-white">
              <table className="w-full min-w-[780px] text-[13px] border-collapse">
                <thead>
                  <tr className="bg-[#EDE9E0] text-left font-mono text-[11px] text-[#565C60] border-b border-[#DDD8CE]">
                    <th className="p-3.5">Réf.</th>
                    <th className="p-3.5">Bien</th>
                    <th className="p-3.5">Ville</th>
                    <th className="p-3.5">Prix</th>
                    <th className="p-3.5">Statut</th>
                    <th className="p-3.5">Vedette</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5DC]">
                  {properties.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3.5 font-mono text-[12px]">{p.reference}</td>
                      <td className="p-3.5 font-medium text-[#171A1D]">{p.title}</td>
                      <td className="p-3.5 text-[#565C60]">{p.city}</td>
                      <td className="p-3.5 font-mono tabular-nums">{formatFCFA(p.price)}</td>
                      <td className="p-3.5">
                        <select
                          value={p.status}
                          onChange={(e) => handleStatusChange(p.id, e.target.value as PropertyStatus)}
                          className="rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-2 py-1 text-[12px]"
                        >
                          {(['brouillon', 'disponible', 'reserve', 'loue', 'vendu', 'archive'] as PropertyStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {formatPropertyStatus(st)}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(p.id)}
                          className={`px-2.5 py-1 text-[11px] border rounded-[2px] cursor-pointer ${
                            p.featured
                              ? 'border-[#C4A474] bg-[#C4A474] text-[#102C29] font-semibold'
                              : 'border-[#DDD8CE] text-[#565C60]'
                          }`}
                        >
                          {p.featured ? 'Oui' : 'Non'}
                        </button>
                      </td>
                      <td className="p-3.5">
                        {confirmDeleteId === p.id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleDelete(p.id)}
                              className="rounded-[2px] bg-[#9A342D] px-2 py-1 text-[11px] font-medium text-white cursor-pointer"
                            >
                              Confirmer
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[11px] text-[#565C60] hover:underline cursor-pointer"
                            >
                              Annuler
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="text-[#9A342D] hover:opacity-80 cursor-pointer"
                            aria-label="Supprimer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'appointments' && (
          <div className="border border-[#DDD8CE] bg-white overflow-x-auto">
            {appointments.length === 0 ? (
              <div className="p-10 text-center text-[#565C60]">
                Aucun rendez-vous planifié dans cette session. Testez la prise de rendez-vous sur une fiche bien ou sur /rendez-vous.
              </div>
            ) : (
              <table className="w-full min-w-[820px] text-[13px] border-collapse">
                <thead>
                  <tr className="bg-[#EDE9E0] text-left font-mono text-[11px] text-[#565C60] border-b border-[#DDD8CE]">
                    <th className="p-3.5">Code</th>
                    <th className="p-3.5">Date &amp; heure</th>
                    <th className="p-3.5">Format</th>
                    <th className="p-3.5">Bien / Agence</th>
                    <th className="p-3.5">Contact</th>
                    <th className="p-3.5">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5DC]">
                  {appointments.map((apt) => (
                    <tr key={apt.id}>
                      <td className="p-3.5 font-mono text-[12px] text-[#102C29] whitespace-nowrap">
                        {apt.bookingCode}
                      </td>
                      <td className="p-3.5 whitespace-nowrap capitalize tabular-nums">
                        <div>{formatAppointmentDateFr(apt.date)}</div>
                        <div className="font-mono text-[12px] text-[#9A7C4F]">{apt.timeSlot} WAT</div>
                      </td>
                      <td className="p-3.5 whitespace-nowrap">
                        <span className="font-medium text-[#171A1D]">
                          {apt.visitMode === 'virtuelle' ? 'Virtuelle' : 'Physique'}
                        </span>
                        {apt.visitMode === 'virtuelle' && (
                          <div className="text-[11px] text-[#565C60]">
                            {formatVirtualPlatform(apt.virtualPlatform)}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 text-[#565C60]">
                        {apt.propertyRef ? `${apt.propertyRef} — ${apt.propertyTitle}` : `Conseil · ${apt.agencyCity}`}
                      </td>
                      <td className="p-3.5">
                        <div className="font-medium text-[#171A1D]">{apt.fullName}</div>
                        <div className="font-mono text-[12px] text-[#565C60]">{apt.phone}</div>
                      </td>
                      <td className="p-3.5">
                        <select
                          value={apt.status}
                          onChange={(e) => {
                            setAppointments(
                              dataService.updateAppointmentStatus(apt.id, e.target.value as AppointmentStatus)
                            );
                            notify(`Rendez-vous ${apt.bookingCode} mis à jour.`);
                          }}
                          className="rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-2 py-1 text-[12px]"
                        >
                          <option value="en_attente">En attente</option>
                          <option value="confirme">Confirmé</option>
                          <option value="replanifie">Replanifié</option>
                          <option value="effectue">Effectué</option>
                          <option value="annule">Annulé</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'leads' && (
          <div className="border border-[#DDD8CE] bg-white overflow-x-auto">
            {leads.length === 0 ? (
              <div className="p-10 text-center text-[#565C60]">
                Aucun prospect enregistré dans cette session. Testez un formulaire de contact ou de visite.
              </div>
            ) : (
              <table className="w-full min-w-[720px] text-[13px] border-collapse">
                <thead>
                  <tr className="bg-[#EDE9E0] text-left font-mono text-[11px] text-[#565C60] border-b border-[#DDD8CE]">
                    <th className="p-3.5">Type</th>
                    <th className="p-3.5">Nom</th>
                    <th className="p-3.5">Téléphone</th>
                    <th className="p-3.5">Bien / Objet</th>
                    <th className="p-3.5">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE5DC]">
                  {leads.map((l) => (
                    <tr key={l.id}>
                      <td className="p-3.5 capitalize">{l.type}</td>
                      <td className="p-3.5 font-medium">{l.fullName}</td>
                      <td className="p-3.5 font-mono">{l.phone}</td>
                      <td className="p-3.5 text-[#565C60]">{l.propertyRef || l.subject || l.message.slice(0, 48)}</td>
                      <td className="p-3.5">
                        <select
                          value={l.status}
                          onChange={(e) =>
                            setLeads(dataService.updateLeadStatus(l.id, e.target.value as LeadRecord['status']))
                          }
                          className="rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-2 py-1 text-[12px]"
                        >
                          <option value="nouveau">Nouveau</option>
                          <option value="contacte">Contacté</option>
                          <option value="qualifie">Qualifié</option>
                          <option value="clos">Clos</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'submissions' && (
          <div className="space-y-4">
            {submissions.length === 0 ? (
              <div className="border border-[#DDD8CE] bg-white p-10 text-center text-[#565C60]">
                Aucune soumission propriétaire enregistrée dans cette session.
              </div>
            ) : (
              submissions.map((sub) => (
                <div key={sub.id} className="border border-[#DDD8CE] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-mono text-[#9A7C4F] uppercase">
                      {sub.projectType} · {sub.status}
                    </div>
                    <h3 className="mt-1 font-display text-[24px] font-medium text-[#102C29]">
                      {sub.category} — {sub.neighborhood}, {sub.city}
                    </h3>
                    <p className="mt-1 text-[13px] text-[#565C60]">
                      {sub.fullName} · {sub.phone} · {sub.description}
                    </p>
                  </div>
                  {sub.status === 'en_attente' && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleValidateSubmission(sub)}
                        className="rounded-[2px] bg-[#102C29] px-4 py-2 text-[12px] font-semibold text-white cursor-pointer"
                      >
                        Créer brouillon
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubmissions(dataService.updateSubmissionStatus(sub.id, 'refuse'))}
                        className="rounded-[2px] border border-[#DDD8CE] px-4 py-2 text-[12px] text-[#9A342D] cursor-pointer"
                      >
                        Refuser
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
