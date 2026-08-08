import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { personsApi } from '@/services/api/persons.api';
import { localizationApi } from '@/services/api/localization.api';
import { Button } from '@/components/ui';
import { PERSON_FORM_STEPS } from '@/types/personForm';
import { DOC_LABELS, DOC_TYPES_ALL } from '@/types/person';
import { DOC_MASKS, DOC_PLACEHOLDERS, applyMask } from '@/utils/masks';
import type { StepDef, DraftDocument, DraftContact, DraftAddress } from '@/types/personForm';
import type { Country, State, City, CreatePersonRequest, DocumentType } from '@/types/person';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CONTACT_LABELS: Record<string, string> = {
  email: 'Email', phone: 'Telefone', whatsapp: 'WhatsApp',
};

const ADDRESS_TYPES = ['residencial', 'comercial'];


function fieldClass(error?: boolean) {
  return [
    'w-full px-3 py-2 text-sm border-2 rounded-md focus:outline-none bg-white transition-colors',
    error ? 'border-red-400 focus:border-red-500' : 'border-trail-300 focus:border-copper-500',
  ].join(' ');
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em] mb-1">
      {children}
    </label>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="text-xs text-red-500 mt-1">{msg}</p>;
}

// ─── Step indicator ───────────────────────────────────────────────────────────

function StepIndicator({ steps, current, onGoTo }: {
  steps: StepDef[]; current: number; onGoTo: (i: number) => void;
}) {
  return (
    <>
      <aside className="hidden md:flex flex-col gap-1 w-52 flex-shrink-0 pr-8 pt-2">
        {steps.map((step, i) => {
          const done   = i < current;
          const active = i === current;
          return (
            <div key={step.key}>
              <button
                type="button"
                onClick={() => done && onGoTo(i)}
                disabled={!done}
                className={[
                  'flex items-start gap-3 w-full text-left px-3 py-3 rounded-xl transition-colors',
                  active ? 'bg-copper-50' : '',
                  done   ? 'cursor-pointer hover:bg-trail-100' : 'cursor-default',
                ].join(' ')}
              >
                <div className={[
                  'w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border-2 text-xs font-bold mt-0.5 transition-colors',
                  active ? 'border-copper-500 bg-copper-500 text-white'
                         : done   ? 'border-copper-400 bg-copper-400 text-white'
                                  : 'border-trail-300 bg-white text-trail-400',
                ].join(' ')}>
                  {done ? (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : i + 1}
                </div>
                <div className="min-w-0">
                  <p className={[
                    'text-sm font-semibold font-display uppercase tracking-wide leading-tight',
                    active ? 'text-copper-700' : done ? 'text-trail-700' : 'text-trail-400',
                  ].join(' ')}>
                    {step.label}
                  </p>
                  <p className={['text-xs mt-0.5', active ? 'text-copper-500' : 'text-trail-400'].join(' ')}>
                    {step.description}
                  </p>
                </div>
              </button>
              {i < steps.length - 1 && (
                <div className={[
                  'ml-6 w-0.5 h-4 transition-colors',
                  i < current ? 'bg-copper-300' : 'bg-trail-200',
                ].join(' ')} />
              )}
            </div>
          );
        })}
      </aside>

      <div className="flex md:hidden items-center gap-2 mb-6">
        {steps.map((step, i) => {
          const done   = i < current;
          const active = i === current;
          return (
            <div key={step.key} className="flex items-center gap-2 flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <div className={[
                  'w-7 h-7 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-colors',
                  active ? 'border-copper-500 bg-copper-500 text-white'
                         : done   ? 'border-copper-400 bg-copper-400 text-white'
                                  : 'border-trail-200 bg-white text-trail-300',
                ].join(' ')}>
                  {done ? (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : i + 1}
                </div>
                <span className={[
                  'text-[10px] font-bold font-display uppercase tracking-wide leading-none text-center',
                  active ? 'text-copper-600' : done ? 'text-trail-500' : 'text-trail-300',
                ].join(' ')}>
                  {step.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className={[
                  'flex-1 h-0.5 mb-4 rounded-full transition-colors',
                  i < current ? 'bg-copper-400' : 'bg-trail-200',
                ].join(' ')} />
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

function StepHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-5">
      <h2 className="font-display text-xl font-bold text-trail-900 uppercase tracking-wide">{title}</h2>
      <p className="text-sm text-trail-500 mt-1">{sub}</p>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

const EMPTY_ADDRESS: DraftAddress = {
  address_type: 'residencial',
  street: '', number: '', complement: '',
  neighborhood: '', zip_code: '',
  country_id: '', state_id: '', city_id: '',
};

export default function PersonFormPage() {
  const navigate = useNavigate();
  const { id }   = useParams<{ id: string }>();
  const isEdit   = !!id;

  const [step,        setStep]        = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [stepError,   setStepError]   = useState<string | null>(null);
  const [submitting,  setSubmitting]  = useState(false);

  // ── Basic info ──
  const [fullName, setFullName] = useState('');

  // ── Documents ──
  const [documents,    setDocuments]    = useState<DraftDocument[]>([]);
  const [newDocType,   setNewDocType]   = useState<DocumentType>(DOC_TYPES_ALL[0] as DocumentType);
  const [newDocValue,  setNewDocValue]  = useState('');
  const [docError,     setDocError]     = useState('');

  // ── Contacts ──
  const [contacts,         setContacts]         = useState<DraftContact[]>([]);
  const [newContactType,   setNewContactType]   = useState<'email' | 'phone' | 'whatsapp'>('email');
  const [newContactValue,  setNewContactValue]  = useState('');
  const [contactError,     setContactError]     = useState('');

  // ── Address ──
  const [address,     setAddress]     = useState<DraftAddress>(EMPTY_ADDRESS);
  const [addrErrors,  setAddrErrors]  = useState<Partial<Record<keyof DraftAddress, string>>>({});
  const [countries,   setCountries]   = useState<Country[]>([]);
  const [states,      setStates]      = useState<State[]>([]);
  const [cities,      setCities]      = useState<City[]>([]);
  const [locLoading,  setLocLoading]  = useState(false);

  // ── Personal ──
  const [birthDate,      setBirthDate]      = useState('');
  const [nationalityId,  setNationalityId]  = useState('');

  const steps: StepDef[] = [
    PERSON_FORM_STEPS[1],
    PERSON_FORM_STEPS[2],
    PERSON_FORM_STEPS[3],
    PERSON_FORM_STEPS[4],
  ];
  const isLastStep = step === steps.length - 1;

  useEffect(() => {
    localizationApi.countries().then(setCountries).catch(() => {});
  }, []);

  // Load for edit mode
  useEffect(() => {
    if (!id) return;
    personsApi.getById(id).then((p) => {
      setFullName(p.full_name ?? '');
      setDocuments((p.documents ?? []).map((d) => ({ type: d.type, value: d.value })));
      setContacts((p.contacts ?? []).map((c) => ({ type: c.type, value: c.value })));
      setBirthDate(p.birth_date ?? '');
      setNationalityId(p.nationality?.id ?? '');

      const addr = p.addresses?.[0];
      if (addr) {
        const country_id = addr.city?.state?.country?.id ?? '';
        const state_id   = addr.city?.state?.id ?? '';
        setAddress({
          address_type: 'residencial',
          street:       addr.street ?? '',
          number:       addr.number ?? '',
          complement:   addr.complement ?? '',
          neighborhood: addr.neighborhood ?? '',
          zip_code:     addr.zip_code ?? '',
          country_id,
          state_id,
          city_id:      addr.city?.id ?? '',
        });
        if (country_id) {
          setLocLoading(true);
          localizationApi.states(country_id).then(async (ss) => {
            setStates(ss);
            if (state_id) {
              const cs = await localizationApi.cities(state_id);
              setCities(cs);
            }
          }).catch(() => {}).finally(() => setLocLoading(false));
        }
      }
    }).catch(() => setServerError('Erro ao carregar pessoa.'));
  }, [id]);

  // ── Document helpers ──
  const addDocument = () => {
    setDocError('');
    if (!newDocValue.trim()) { setDocError('Informe o número do documento.'); return; }
    setDocuments((prev) => [...prev, { type: newDocType, value: newDocValue.trim() }]);
    setNewDocValue('');
  };

  // ── Contact helpers ──
  const addContact = () => {
    setContactError('');
    if (!newContactValue.trim()) { setContactError('Informe o valor do contato.'); return; }
    if (newContactType === 'email' && !/^[^@]+@[^@]+\.[^@]+$/.test(newContactValue)) {
      setContactError('Email inválido.'); return;
    }
    setContacts((prev) => [...prev, { type: newContactType, value: newContactValue.trim() }]);
    setNewContactValue('');
  };

  // ── Address helpers ──
  const setAddr = (key: keyof DraftAddress, value: string) =>
    setAddress((prev) => ({ ...prev, [key]: value }));

  const onCountryChange = (value: string) => {
    setAddr('country_id', value);
    setAddr('state_id', '');
    setAddr('city_id', '');
    setStates([]); setCities([]);
    if (!value) return;
    setLocLoading(true);
    localizationApi.states(value).then(setStates).catch(() => {}).finally(() => setLocLoading(false));
  };

  const onStateChange = (value: string) => {
    setAddr('state_id', value);
    setAddr('city_id', '');
    setCities([]);
    if (!value) return;
    setLocLoading(true);
    localizationApi.cities(value).then(setCities).catch(() => {}).finally(() => setLocLoading(false));
  };

  // ── Step validation ──
  const validateStep = (): boolean => {
    setStepError(null);
    const key = steps[step].key;
    if (key === 'ident') {
      if (fullName.trim().length < 2) { setStepError('Nome completo deve ter pelo menos 2 caracteres.'); return false; }
    }
    if (key === 'address') {
      const errs: Partial<Record<keyof DraftAddress, string>> = {};
      if (!address.country_id)  errs.country_id  = 'Obrigatório';
      if (!address.state_id)    errs.state_id    = 'Obrigatório';
      if (!address.city_id)     errs.city_id     = 'Obrigatório';
      if (!address.street.trim()) errs.street    = 'Obrigatório';
      if (!address.number.trim()) errs.number    = 'Obrigatório';
      if (!address.neighborhood.trim()) errs.neighborhood = 'Obrigatório';
      if (!address.zip_code.trim()) errs.zip_code = 'Obrigatório';
      setAddrErrors(errs);
      if (Object.keys(errs).length > 0) { setStepError('Preencha todos os campos obrigatórios.'); return false; }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) setStep((s) => s + 1);
  };

  // ── Submit ──
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep()) return;
    setSubmitting(true);
    setServerError(null);

    const payload: CreatePersonRequest = {
      full_name:  fullName.trim(),
      documents:  documents.length > 0 ? documents : undefined,
      contacts:   contacts.length > 0 ? contacts : undefined,
      addresses: [{
        address_type: address.address_type,
        street:       address.street.trim(),
        number:       address.number.trim(),
        complement:   address.complement.trim() || undefined,
        neighborhood: address.neighborhood.trim(),
        zip_code:     address.zip_code.trim(),
        city_id:      address.city_id,
      }],
    };

    if (birthDate)     payload.birth_date     = birthDate;
    if (nationalityId) payload.nationality_id = nationalityId;

    try {
      if (isEdit) {
        await personsApi.update(id!, {
          full_name:      payload.full_name,
          birth_date:     payload.birth_date,
          nationality_id: payload.nationality_id,
        });
      } else { await personsApi.create(payload); }
      navigate('/persons');
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? 'Erro ao salvar pessoa.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentKey = steps[step]?.key;

  return (
    <div>
      <div className="mb-6 flex items-start gap-3">
        <div className="w-1 self-stretch bg-copper-500 rounded-full mt-1" />
        <div>
          <h1 className="font-display text-2xl font-bold text-trail-900 tracking-wide uppercase">
            {isEdit ? 'Editar Pessoa' : 'Nova Pessoa'}
          </h1>
          <p className="text-trail-500 text-sm mt-0.5">
            {isEdit ? 'Atualize os dados da pessoa' : 'Preencha as informações em etapas'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-card-md border border-trail-200 overflow-hidden">
        <form onSubmit={handleSubmit} noValidate>
          <div className="flex flex-col md:flex-row">

            <div className="md:w-60 flex-shrink-0 bg-trail-50/60 border-b md:border-b-0 md:border-r border-trail-200 p-6">
              <StepIndicator steps={steps} current={step} onGoTo={setStep} />
            </div>

            <div className="flex-1 p-6 sm:p-8 min-w-0">

              {serverError && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-600 mb-6 font-medium">
                  {serverError}
                </div>
              )}
              {stepError && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-700 mb-5">
                  {stepError}
                </div>
              )}

              {/* ── Step: Identificação ── */}
              {currentKey === 'ident' && (
                <div className="space-y-5">
                  <StepHeader title="Identificação" sub="Nome e documentos da pessoa." />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <FieldLabel>Nome completo *</FieldLabel>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="João da Silva ou Empresa Ltda."
                        className={fieldClass(!fullName.trim())}
                      />
                    </div>
                  </div>

                  {/* Documents */}
                  <div>
                    <p className="text-xs font-bold font-display text-trail-500 uppercase tracking-widest mb-3">
                      Documentos
                    </p>

                    {documents.length > 0 && (
                      <div className="divide-y divide-trail-100 border border-trail-200 rounded-lg mb-3 overflow-hidden">
                        {documents.map((doc, i) => (
                          <div key={i} className="flex items-center gap-3 px-3 py-2.5">
                            <span className="text-xs font-bold font-mono text-copper-600 w-14 flex-shrink-0 uppercase">
                              {DOC_LABELS[doc.type] ?? doc.type}
                            </span>
                            <span className="flex-1 text-sm text-trail-800 font-mono">{doc.value}</span>
                            <button
                              type="button"
                              onClick={() => setDocuments((prev) => prev.filter((_, j) => j !== i))}
                              className="text-red-400 hover:text-red-600 transition-colors p-1"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2 items-start">
                      <select
                        value={newDocType}
                        onChange={(e) => { setNewDocType(e.target.value as DocumentType); setNewDocValue(''); }}
                        className="px-2.5 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white"
                      >
                        {DOC_TYPES_ALL.map((t) => (
                          <option key={t} value={t}>{DOC_LABELS[t]}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newDocValue}
                        onChange={(e) => {
                          const mask = DOC_MASKS[newDocType];
                          setNewDocValue(mask ? applyMask(e.target.value, mask) : e.target.value);
                        }}
                        placeholder={DOC_PLACEHOLDERS[newDocType] ?? 'Número'}
                        className="flex-1 px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white font-mono"
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addDocument())}
                      />
                      <Button type="button" size="sm" onClick={addDocument}>
                        + Adicionar
                      </Button>
                    </div>
                    {docError && <p className="text-xs text-red-500 mt-1">{docError}</p>}
                  </div>
                </div>
              )}

              {/* ── Step: Contatos ── */}
              {currentKey === 'contacts' && (
                <div className="space-y-5">
                  <StepHeader title="Contatos" sub="Telefone, email e outros meios de contato (opcional)." />

                  {contacts.length > 0 && (
                    <div className="divide-y divide-trail-100 border border-trail-200 rounded-lg overflow-hidden">
                      {contacts.map((c, i) => (
                        <div key={i} className="flex items-center gap-3 px-3 py-2.5">
                          <span className="text-xs font-bold text-copper-600 w-20 flex-shrink-0 uppercase font-display">
                            {CONTACT_LABELS[c.type] ?? c.type}
                          </span>
                          <span className="flex-1 text-sm text-trail-800">{c.value}</span>
                          <button
                            type="button"
                            onClick={() => setContacts((prev) => prev.filter((_, j) => j !== i))}
                            className="text-red-400 hover:text-red-600 transition-colors p-1"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {contacts.length === 0 && (
                    <div className="text-center py-6 border-2 border-dashed border-trail-200 rounded-lg text-trail-400 text-sm">
                      Nenhum contato adicionado ainda.
                    </div>
                  )}

                  <div className="flex gap-2 items-start">
                    <select
                      value={newContactType}
                      onChange={(e) => setNewContactType(e.target.value as 'email' | 'phone' | 'whatsapp')}
                      className="px-2.5 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white"
                    >
                      {Object.entries(CONTACT_LABELS).map(([v, l]) => (
                        <option key={v} value={v}>{l}</option>
                      ))}
                    </select>
                    <input
                      type={newContactType === 'email' ? 'email' : 'text'}
                      value={newContactValue}
                      onChange={(e) => setNewContactValue(e.target.value)}
                      placeholder={
                        newContactType === 'email'    ? 'email@exemplo.com'
                        : newContactType === 'phone'   ? '(11) 3333-4444'
                        : newContactType === 'whatsapp'? '+55 11 99999-9999'
                        : 'Valor'
                      }
                      className="flex-1 px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white"
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addContact())}
                    />
                    <Button type="button" size="sm" onClick={addContact}>
                      + Adicionar
                    </Button>
                  </div>
                  {contactError && <p className="text-xs text-red-500 mt-1">{contactError}</p>}
                </div>
              )}

              {/* ── Step: Endereço ── */}
              {currentKey === 'address' && (
                <div className="space-y-5">
                  <StepHeader title="Endereço" sub="Localização da pessoa ou sede da empresa." />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    {/* Address type */}
                    <div className="sm:col-span-2">
                      <FieldLabel>Tipo de endereço</FieldLabel>
                      <select
                        value={address.address_type}
                        onChange={(e) => setAddr('address_type', e.target.value)}
                        className={fieldClass()}
                      >
                        {ADDRESS_TYPES.map((t) => (
                          <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                        ))}
                      </select>
                    </div>

                    {/* Country */}
                    <div>
                      <FieldLabel>País *</FieldLabel>
                      <select
                        value={address.country_id}
                        onChange={(e) => onCountryChange(e.target.value)}
                        className={fieldClass(!!addrErrors.country_id)}
                      >
                        <option value="">{locLoading ? 'Carregando...' : 'Selecione o país'}</option>
                        {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                      <FieldError msg={addrErrors.country_id} />
                    </div>

                    {/* State */}
                    <div>
                      <FieldLabel>Estado *</FieldLabel>
                      <select
                        value={address.state_id}
                        onChange={(e) => onStateChange(e.target.value)}
                        disabled={!address.country_id || states.length === 0}
                        className={fieldClass(!!addrErrors.state_id)}
                      >
                        <option value="">{!address.country_id ? 'Selecione um país' : locLoading ? 'Carregando...' : 'Selecione o estado'}</option>
                        {states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                      <FieldError msg={addrErrors.state_id} />
                    </div>

                    {/* City */}
                    <div className="sm:col-span-2">
                      <FieldLabel>Cidade *</FieldLabel>
                      <select
                        value={address.city_id}
                        onChange={(e) => setAddr('city_id', e.target.value)}
                        disabled={!address.state_id || cities.length === 0}
                        className={fieldClass(!!addrErrors.city_id)}
                      >
                        <option value="">{!address.state_id ? 'Selecione um estado' : locLoading ? 'Carregando...' : 'Selecione a cidade'}</option>
                        {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                      <FieldError msg={addrErrors.city_id} />
                    </div>

                    {/* Street */}
                    <div className="sm:col-span-2">
                      <FieldLabel>Rua / Avenida *</FieldLabel>
                      <input type="text" value={address.street} onChange={(e) => setAddr('street', e.target.value)}
                        placeholder="Rua das Flores" className={fieldClass(!!addrErrors.street)} />
                      <FieldError msg={addrErrors.street} />
                    </div>

                    {/* Number */}
                    <div>
                      <FieldLabel>Número *</FieldLabel>
                      <input type="text" value={address.number} onChange={(e) => setAddr('number', e.target.value)}
                        placeholder="123" className={fieldClass(!!addrErrors.number)} />
                      <FieldError msg={addrErrors.number} />
                    </div>

                    {/* ZIP */}
                    <div>
                      <FieldLabel>CEP *</FieldLabel>
                      <input type="text" value={address.zip_code}
                        onChange={(e) => setAddr('zip_code', applyMask(e.target.value, '99999-999'))}
                        placeholder="00000-000" className={fieldClass(!!addrErrors.zip_code)} />
                      <FieldError msg={addrErrors.zip_code} />
                    </div>

                    {/* Neighborhood */}
                    <div className="sm:col-span-2">
                      <FieldLabel>Bairro *</FieldLabel>
                      <input type="text" value={address.neighborhood} onChange={(e) => setAddr('neighborhood', e.target.value)}
                        placeholder="Centro" className={fieldClass(!!addrErrors.neighborhood)} />
                      <FieldError msg={addrErrors.neighborhood} />
                    </div>

                    {/* Complement */}
                    <div className="sm:col-span-2">
                      <FieldLabel>Complemento</FieldLabel>
                      <input type="text" value={address.complement} onChange={(e) => setAddr('complement', e.target.value)}
                        placeholder="Apto 1 (opcional)" className={fieldClass()} />
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step: Dados pessoais ── */}
              {currentKey === 'personal' && (
                <div className="space-y-5">
                  <StepHeader title="Dados pessoais" sub="Informações adicionais da pessoa física (opcional)." />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel>Data de nascimento</FieldLabel>
                      <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)}
                        className={fieldClass()} />
                    </div>
                    <div>
                      <FieldLabel>Nacionalidade</FieldLabel>
                      <select
                        value={nationalityId}
                        onChange={(e) => setNationalityId(e.target.value)}
                        className={fieldClass()}
                      >
                        <option value="">Selecione o país de origem</option>
                        {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-trail-200">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => step > 0 ? setStep((s) => s - 1) : navigate('/persons')}
                >
                  {step === 0 ? 'Cancelar' : '← Voltar'}
                </Button>
                {isLastStep ? (
                  <Button type="submit" loading={submitting}>
                    {isEdit ? 'Salvar alterações' : 'Cadastrar pessoa'}
                  </Button>
                ) : (
                  <Button type="button" onClick={handleNext}>Próximo →</Button>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
