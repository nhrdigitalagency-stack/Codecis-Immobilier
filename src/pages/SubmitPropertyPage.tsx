import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Check, Upload, X } from 'lucide-react';
import { dataService } from '../services/dataService';
import { PageMeta } from '../components/ui/PageMeta';

type ProjectType = 'vendre' | 'louer' | 'gerer' | 'estimer';

export default function SubmitPropertyPage() {
  const [params] = useSearchParams();
  const initialProject = (params.get('projet') as ProjectType) || 'vendre';

  const [step, setStep] = useState(1);
  const [projectType, setProjectType] = useState<ProjectType>(
    ['vendre', 'louer', 'gerer', 'estimer'].includes(initialProject) ? initialProject : 'vendre'
  );
  const [category, setCategory] = useState('Villa');
  const [city, setCity] = useState('Yaoundé');
  const [neighborhood, setNeighborhood] = useState('');
  const [address, setAddress] = useState('');
  const [surface, setSurface] = useState('');
  const [rooms, setRooms] = useState('');
  const [desiredPrice, setDesiredPrice] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<{ name: string; preview: string }[]>([]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [preferredContact, setPreferredContact] = useState<'telephone' | 'whatsapp' | 'email'>('whatsapp');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const allowed = files.filter((f) => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);
    allowed.slice(0, 6 - photos.length).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [...prev.slice(0, 5), { name: file.name, preview: reader.result as string }]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const nextStep = () => {
    setError('');
    if (step === 2 && (!neighborhood.trim() || !description.trim())) {
      setError('Veuillez préciser le quartier et une brève description du bien.');
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !consent) {
      setError('Veuillez indiquer votre nom, votre téléphone et accepter le consentement.');
      return;
    }
    setError('');
    dataService.addSubmission({
      projectType,
      category,
      city,
      neighborhood: neighborhood.trim(),
      address: address.trim() || undefined,
      surface: surface.trim() || undefined,
      rooms: rooms.trim() || undefined,
      desiredPrice: desiredPrice.trim() || undefined,
      description: description.trim(),
      photoNames: photos.map((p) => p.name),
      fullName: fullName.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim() || undefined,
      email: email.trim() || undefined,
      preferredContact,
    });
    dataService.trackEvent('owner_submission', { projectType, city });
    setSubmitted(true);
  };

  return (
    <div className="pt-[74px] min-h-screen bg-[#F6F4EF]">
      <PageMeta
        title="Confier mon bien | CODECIS Immobilier"
        description="Soumettez votre bien immobilier à vendre, louer, gérer ou estimer auprès de CODECIS Immobilier."
      />

      <div className="bg-[#102C29] text-white py-14">
        <div className="mx-auto max-w-[920px] px-6 lg:px-10">
          <div className="text-[12px] font-mono tracking-[0.06em] text-[#C4A474]">
            Espace propriétaires
          </div>
          <h1 className="mt-2 font-display text-[clamp(2.3rem,4vw,3.6rem)] leading-[1.06] font-medium">
            Valorisons ensemble votre patrimoine immobilier.
          </h1>
          <p className="mt-3 text-[14px] text-[#C9D3D1]">
            Aucun bien soumis n’est publié automatiquement : une validation administrative et
            documentaire est effectuée avant toute mise en ligne.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[920px] px-4 sm:px-6 py-8 sm:py-12 lg:px-10">
        {submitted ? (
          <div className="border border-[#C4A474] bg-white p-6 sm:p-8 lg:p-10 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#102C29] text-[#C4A474]">
              <Check className="h-6 w-6" />
            </div>
            <h2 className="font-display text-[28px] sm:text-[32px] font-medium text-[#102C29]">
              Dossier enregistré en attente de validation
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[14px] leading-relaxed text-[#565C60]">
              Merci {fullName}. En mode démonstration, votre soumission est enregistrée dans
              l’onglet Propriétaires de l’interface <Link to="/admin" className="underline text-[#102C29]">/admin</Link> et
              reste non publiée jusqu’à validation.
            </p>
            <Link
              to="/"
              className="mt-7 inline-block rounded-[2px] bg-[#102C29] px-6 py-3 text-[13px] font-semibold text-white"
            >
              Retour à l’accueil
            </Link>
          </div>
        ) : (
          <div className="border border-[#DDD8CE] bg-white p-4 sm:p-6 md:p-9">
            {/* Step indicator */}
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2 border-b border-[#EAE5DC] pb-5 mb-6 text-[11px] sm:text-[12px]">
              {['Projet', 'Bien', 'Photos', 'Contact'].map((label, idx) => {
                const n = idx + 1;
                const active = n === step;
                const done = n < step;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => n < step && setStep(n)}
                    className={`flex items-center gap-2 text-left cursor-pointer ${
                      active
                        ? 'text-[#102C29] font-semibold'
                        : done
                          ? 'text-[#9A7C4F]'
                          : 'text-[#8C9296]'
                    }`}
                  >
                    <span className="font-mono text-[11px]">0{n}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} noValidate>
              {step === 1 && (
                <div>
                  <h2 className="font-display text-[28px] font-medium text-[#102C29]">
                    Quelle est la nature de votre projet ?
                  </h2>
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {(
                      [
                        { id: 'vendre', label: 'Vendre mon bien', sub: 'Estimation et commercialisation' },
                        { id: 'louer', label: 'Mettre en location', sub: 'Recherche de locataires qualifiés' },
                        { id: 'gerer', label: 'Faire gérer', sub: 'Gérance locative complète' },
                        { id: 'estimer', label: 'Faire estimer', sub: 'Évaluation de la valeur' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setProjectType(opt.id)}
                        className={`border p-5 text-left transition-colors cursor-pointer ${
                          projectType === opt.id
                            ? 'border-[#102C29] bg-[#102C29] text-white'
                            : 'border-[#DDD8CE] bg-[#F6F4EF] text-[#171A1D] hover:border-[#C4A474]'
                        }`}
                      >
                        <div className="text-[15px] font-semibold">{opt.label}</div>
                        <div
                          className={`mt-1 text-[12px] ${
                            projectType === opt.id ? 'text-[#C9D3D1]' : 'text-[#565C60]'
                          }`}
                        >
                          {opt.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="font-display text-[28px] font-medium text-[#102C29]">
                    Informations sur le bien
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-medium mb-1">Type de bien</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px]"
                      >
                        {['Villa', 'Appartement', 'Studio', 'Immeuble', 'Terrain', 'Bureau', 'Boutique', 'Fonds de commerce'].map(
                          (c) => (
                            <option key={c} value={c}>{c}</option>
                          )
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">Ville</label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px]"
                      >
                        <option value="Yaoundé">Yaoundé</option>
                        <option value="Douala">Douala</option>
                        <option value="Kribi">Kribi</option>
                        <option value="Autre">Autre ville</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">Quartier *</label>
                      <input
                        type="text"
                        value={neighborhood}
                        onChange={(e) => setNeighborhood(e.target.value)}
                        placeholder="Ex. Bastos, Bonamoussadi..."
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">Adresse ou repère</label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">Surface (m²)</label>
                      <input
                        type="text"
                        value={surface}
                        onChange={(e) => setSurface(e.target.value)}
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">Prix souhaité (FCFA)</label>
                      <input
                        type="text"
                        value={desiredPrice}
                        onChange={(e) => setDesiredPrice(e.target.value)}
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px] font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">Nombre de pièces</label>
                      <input
                        type="text"
                        value={rooms}
                        onChange={(e) => setRooms(e.target.value)}
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium mb-1">Description *</label>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="État général, titre foncier ou documents disponibles, atouts..."
                      className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px] resize-none"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="font-display text-[28px] font-medium text-[#102C29]">
                    Photographies (optionnel)
                  </h2>
                  <p className="mt-1 text-[13px] text-[#565C60]">
                    Formats image uniquement (5 Mo max par fichier, jusqu’à 6 aperçus).
                  </p>
                  <label className="mt-5 flex flex-col items-center justify-center border border-dashed border-[#C4A474] bg-[#F6F4EF] p-10 text-center cursor-pointer hover:bg-[#EDE9E0] transition-colors">
                    <Upload className="h-6 w-6 text-[#9A7C4F]" />
                    <span className="mt-2 text-[14px] font-medium text-[#102C29]">
                      Sélectionner des photos depuis votre appareil
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                  {photos.length > 0 && (
                    <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {photos.map((p, idx) => (
                        <div key={`${p.name}-${idx}`} className="relative border border-[#DDD8CE] aspect-[4/3] overflow-hidden">
                          <img src={p.preview} alt={p.name} className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute top-2 right-2 h-7 w-7 inline-flex items-center justify-center bg-[#102C29] text-white cursor-pointer"
                            aria-label="Supprimer cette photo"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <h2 className="font-display text-[28px] font-medium text-[#102C29]">
                    Vos coordonnées
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-medium mb-1">Nom complet *</label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">Téléphone *</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">WhatsApp</label>
                      <input
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">E-mail</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-[2px] border border-[#DDD8CE] bg-[#F6F4EF] px-3 py-2.5 text-[14px]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium mb-1">Moyen de contact préféré</label>
                    <div className="flex gap-3">
                      {(['whatsapp', 'telephone', 'email'] as const).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setPreferredContact(c)}
                          className={`px-4 py-2 text-[12px] border rounded-[2px] capitalize cursor-pointer ${
                            preferredContact === c
                              ? 'border-[#102C29] bg-[#102C29] text-white'
                              : 'border-[#DDD8CE] bg-[#F6F4EF]'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-start gap-2.5 text-[13px] text-[#4E5458] cursor-pointer pt-2">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 accent-[#102C29]"
                    />
                    <span>
                      J’accepte que mes informations soient traitées par CODECIS SARL dans le strict
                      cadre de l’étude de mon bien immobilier.
                    </span>
                  </label>
                </div>
              )}

              {error && <p className="mt-4 text-[13px] font-medium text-[#9A342D]">{error}</p>}

              <div className="mt-8 flex items-center justify-between border-t border-[#EAE5DC] pt-6">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="rounded-[2px] border border-[#102C29] px-5 py-2.5 text-[13px] font-semibold text-[#102C29] cursor-pointer"
                  >
                    Précédent
                  </button>
                ) : (
                  <span />
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="rounded-[2px] bg-[#102C29] px-6 py-2.5 text-[13px] font-semibold text-white hover:bg-[#173B37] cursor-pointer"
                  >
                    Continuer
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="rounded-[2px] bg-[#C4A474] px-6 py-2.5 text-[13px] font-semibold text-[#102C29] hover:bg-[#d2b587] cursor-pointer"
                  >
                    Transmettre le dossier
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
