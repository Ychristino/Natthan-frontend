import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { personsApi } from '@/services/api/persons.api';
import { localizationApi } from '@/services/api/localization.api';
import { Button, Input, Select, MaskedInput } from '@/components/ui';
import { personFormSchema, PERSON_FORM_STEPS } from '@/types/personForm';
import { DOC_LABELS } from '@/types/person';
import { DOC_MASKS, DOC_PLACEHOLDERS } from '@/utils/masks';
import type { PersonFormData, StepDef } from '@/types/personForm';
import type { Country, State, City } from '@/types/person';

// ─── Type card ────────────────────────────────────────────────────────────────

function TypeCard({
  value, selected, onClick,
}: { value: 'individual' | 'company'; selected: boolean; onClick: () => void }) {
  const isIndividual = value === 'individual';
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'flex flex-col items-center gap-4 p-6 sm:p-8 rounded-2xl border-2 transition-all text-left w-full',
        'focus:outline-none focus:ring-2 focus:ring-copper-400/50',
        selected
          ? 'border-copper-500 bg-copper-50 shadow-md shadow-copper-100'
          : 'border-trail-200 bg-white hover:border-trail-400 hover:shadow-sm',
      ].join(' ')}
    >
      <div className={[
        'w-16 h-16 rounded-2xl flex items-center justify-center transition-colors',
        selected ? 'bg-copper-500 text-white' : 'bg-trail-100 text-trail-500',
      ].join(' ')}>
        {isIndividual ? (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        ) : (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        )}
      </div>

      <div className="text-center">
        <p className={[
          'font-display font-bold text-lg tracking-wide uppercase',
          selected ? 'text-copper-700' : 'text-trail-800',
        ].join(' ')}>
          {isIndividual ? 'Pessoa Física' : 'Pessoa Jurídica'}
        </p>
        <p className="text-sm text-trail-500 mt-1">
          {isIndividual ? 'CPF · RG · CNH · Passaporte' : 'CNPJ · Inscrição Estadual'}
        </p>
      </div>

      {selected && (
        <div className="w-6 h-6 rounded-full bg-copper-500 flex items-center justify-center flex-shrink-0">
          <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
    </button>
  );
}

// ─── Step indicator ───────────────────────────────────────────────────────────

function StepIndicator({
  steps, current, onGoTo,
}: { steps: StepDef[]; current: number; onGoTo: (i: number) => void }) {
  return (
    <>
      {/* Desktop: vertical sidebar */}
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
                         : done ? 'border-copper-400 bg-copper-400 text-white'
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
                  <p className={[
                    'text-xs mt-0.5',
                    active ? 'text-copper-500' : 'text-trail-400',
                  ].join(' ')}>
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

      {/* Mobile: horizontal progress bar */}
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
                         : done ? 'border-copper-400 bg-copper-400 text-white'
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

// ─── Main component ───────────────────────────────────────────────────────────

export default function PersonFormPage() {
  const navigate = useNavigate();
  const { id }   = useParams<{ id: string }>();
  const isEdit   = !!id;

  const [step,        setStep]        = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [countries,   setCountries]   = useState<Country[]>([]);
  const [states,      setStates]      = useState<State[]>([]);
  const [cities,      setCities]      = useState<City[]>([]);
  const [locLoading,  setLocLoading]  = useState(false);

  const {
    register, handleSubmit, watch, setValue, trigger, reset, control,
    formState: { errors, isSubmitting },
  } = useForm<PersonFormData>({
    resolver: zodResolver(personFormSchema),
    defaultValues: { type: 'individual', country_id: '', state_id: '', city_id: '' },
  });

  const personType = watch('type');
  const countryId  = watch('country_id');
  const stateId    = watch('state_id');

  const steps = useMemo<StepDef[]>(() => [
    ...(!isEdit ? [PERSON_FORM_STEPS[0]] : []),
    PERSON_FORM_STEPS[1],
    PERSON_FORM_STEPS[2],
    ...(personType === 'individual' ? [PERSON_FORM_STEPS[3]] : []),
  ], [isEdit, personType]);

  const isLastStep = step === steps.length - 1;

  useEffect(() => {
    localizationApi.countries().then(setCountries).catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) return;
    personsApi.getById(id).then((p) => {
      const addr = p.address;
      reset({
        type:           p.type,
        full_name:      p.full_name,
        preferred_name: p.preferred_name ?? '',
        doc_type:       p.documents?.[0]?.type ?? '',
        doc_value:      p.documents?.[0]?.value ?? '',
        street:         addr?.street ?? '',
        number:         addr?.number ?? '',
        complement:     addr?.complement ?? '',
        neighborhood:   addr?.neighborhood ?? '',
        zip_code:       addr?.zip_code ?? '',
        country_id:     addr?.city?.state?.country?.id ?? '',
        state_id:       addr?.city?.state?.id ?? '',
        city_id:        addr?.city?.id ?? '',
        birth_date:     p.individual?.birth_date ?? '',
        nationality:    p.individual?.nationality ?? '',
      });
      if (addr?.city?.state?.country?.id) {
        setLocLoading(true);
        localizationApi.states(addr.city.state.country.id)
          .then(async (ss) => {
            setStates(ss);
            if (addr.city?.state?.id) {
              const cs = await localizationApi.cities(addr.city.state.id);
              setCities(cs);
            }
          })
          .catch(() => {})
          .finally(() => setLocLoading(false));
      }
    }).catch(() => setServerError('Erro ao carregar pessoa.'));
  }, [id, reset]);

  const onCountryChange = (value: string) => {
    setValue('state_id', '');
    setValue('city_id', '');
    setStates([]);
    setCities([]);
    if (!value) return;
    setLocLoading(true);
    localizationApi.states(value).then(setStates).catch(() => {}).finally(() => setLocLoading(false));
  };

  const onStateChange = (value: string) => {
    setValue('city_id', '');
    setCities([]);
    if (!value) return;
    setLocLoading(true);
    localizationApi.cities(value).then(setCities).catch(() => {}).finally(() => setLocLoading(false));
  };

  const handleNext = async () => {
    const fields = steps[step].fields as (keyof PersonFormData)[];
    const ok = fields.length === 0 || await trigger(fields);
    if (ok) setStep((s) => s + 1);
  };

  const onSubmit = async (data: PersonFormData) => {
    setServerError(null);
    const payload = {
      type:           data.type,
      full_name:      data.full_name,
      preferred_name: data.preferred_name,
      address: {
        street:       data.street,
        number:       data.number,
        complement:   data.complement ?? '',
        neighborhood: data.neighborhood,
        zip_code:     data.zip_code,
        city_id:      data.city_id,
      },
      ...(data.doc_type && data.doc_value && !isEdit
        ? { document: { type: data.doc_type, value: data.doc_value } }
        : {}),
      ...(data.type === 'individual'
        ? { individual: { birth_date: data.birth_date || undefined, nationality: data.nationality ?? '' } }
        : { company: {} }),
    };
    try {
      if (isEdit) { await personsApi.update(id!, payload); }
      else        { await personsApi.create(payload); }
      navigate('/persons');
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? 'Erro ao salvar pessoa.');
    }
  };

  const currentStep = steps[step];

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

      <div className="bg-white rounded-2xl shadow-sm border border-trail-200 overflow-hidden">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="flex flex-col md:flex-row">

            <div className="md:w-64 flex-shrink-0 bg-trail-50 border-b md:border-b-0 md:border-r border-trail-200 p-6">
              <StepIndicator steps={steps} current={step} onGoTo={setStep} />
            </div>

            <div className="flex-1 p-6 sm:p-8 min-w-0">

              {serverError && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-6">
                  {serverError}
                </div>
              )}

              {/* ── Step: Tipo ── */}
              {currentStep.key === 'type' && (
                <div className="space-y-4">
                  <StepHeader title="Qual o tipo de pessoa?" sub="Isso determina os campos e documentos disponíveis." />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TypeCard value="individual" selected={personType === 'individual'} onClick={() => setValue('type', 'individual')} />
                    <TypeCard value="company"    selected={personType === 'company'}    onClick={() => setValue('type', 'company')} />
                  </div>
                </div>
              )}

              {/* ── Step: Identificação ── */}
              {currentStep.key === 'ident' && (
                <div className="space-y-5">
                  <StepHeader title="Identificação" sub="Nome da pessoa e documento principal." />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <Input id="full_name" label="Nome completo" placeholder="João da Silva"
                        error={errors.full_name?.message} {...register('full_name')} />
                    </div>
                    <div className="sm:col-span-2">
                      <Input id="preferred_name" label="Apelido / Nome preferido" placeholder="João"
                        error={errors.preferred_name?.message} {...register('preferred_name')} />
                    </div>
                  </div>
                  {!isEdit && (
                    <div>
                      <p className="text-xs font-semibold text-trail-500 uppercase tracking-widest mb-3">Documento</p>
                      <div className="grid grid-cols-5 gap-3">
                        <div className="col-span-2">
                          <Controller
                            name="doc_type"
                            control={control}
                            render={({ field }) => (
                              <Select
                                id="doc_type"
                                label="Tipo"
                                value={field.value ?? ''}
                                name={field.name}
                                ref={field.ref}
                                onBlur={field.onBlur}
                                placeholder="Tipo"
                                error={errors.doc_type?.message}
                                onChange={(e) => {
                                  field.onChange(e.target.value);
                                  setValue('doc_value', '');
                                }}
                              >
                                {Object.entries(DOC_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                              </Select>
                            )}
                          />
                        </div>
                        <div className="col-span-3">
                          <Controller
                            name="doc_value"
                            control={control}
                            render={({ field }) => (
                              <MaskedInput
                                id="doc_value"
                                label="Número"
                                mask={DOC_MASKS[watch('doc_type') ?? ''] ?? null}
                                placeholder={DOC_PLACEHOLDERS[watch('doc_type') ?? ''] ?? 'Número do documento'}
                                value={field.value ?? ''}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                ref={field.ref}
                                error={errors.doc_value?.message}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── Step: Endereço ── */}
              {currentStep.key === 'address' && (
                <div className="space-y-5">
                  <StepHeader title="Endereço" sub="Localização da pessoa ou sede da empresa." />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <Controller
                      name="country_id"
                      control={control}
                      render={({ field }) => (
                        <Select
                          id="country_id"
                          label="País"
                          value={field.value}
                          name={field.name}
                          ref={field.ref}
                          onBlur={field.onBlur}
                          placeholder={locLoading ? 'Carregando...' : 'Selecione o país'}
                          error={errors.country_id?.message}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            onCountryChange(e.target.value);
                          }}
                        >
                          {countries.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </Select>
                      )}
                    />

                    <Controller
                      name="state_id"
                      control={control}
                      render={({ field }) => (
                        <Select
                          id="state_id"
                          label="Estado"
                          value={field.value}
                          name={field.name}
                          ref={field.ref}
                          onBlur={field.onBlur}
                          disabled={!countryId || states.length === 0}
                          placeholder={!countryId ? 'Selecione um país primeiro' : locLoading ? 'Carregando...' : 'Selecione o estado'}
                          error={errors.state_id?.message}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            onStateChange(e.target.value);
                          }}
                        >
                          {states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </Select>
                      )}
                    />

                    <div className="sm:col-span-2">
                      <Controller
                        name="city_id"
                        control={control}
                        render={({ field }) => (
                          <Select
                            id="city_id"
                            label="Cidade"
                            value={field.value}
                            name={field.name}
                            ref={field.ref}
                            onBlur={field.onBlur}
                            disabled={!stateId || cities.length === 0}
                            placeholder={!stateId ? 'Selecione um estado primeiro' : locLoading ? 'Carregando...' : 'Selecione a cidade'}
                            error={errors.city_id?.message}
                            onChange={(e) => field.onChange(e.target.value)}
                          >
                            {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </Select>
                        )}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <Input id="street" label="Rua / Avenida" placeholder="Rua das Flores"
                        error={errors.street?.message} {...register('street')} />
                    </div>
                    <Input id="number" label="Número" placeholder="123"
                      error={errors.number?.message} {...register('number')} />
                    <Controller
                      name="zip_code"
                      control={control}
                      render={({ field }) => (
                        <MaskedInput
                          id="zip_code"
                          label="CEP"
                          mask="00000-000"
                          placeholder="00000-000"
                          value={field.value ?? ''}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          ref={field.ref}
                          error={errors.zip_code?.message}
                        />
                      )}
                    />
                    <div className="sm:col-span-2">
                      <Input id="neighborhood" label="Bairro" placeholder="Centro"
                        error={errors.neighborhood?.message} {...register('neighborhood')} />
                    </div>
                    <div className="sm:col-span-2">
                      <Input id="complement" label="Complemento" placeholder="Apto 1 (opcional)" {...register('complement')} />
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step: Dados pessoais ── */}
              {currentStep.key === 'personal' && (
                <div className="space-y-5">
                  <StepHeader title="Dados pessoais" sub="Informações adicionais da pessoa física." />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input id="birth_date" label="Data de nascimento" type="date"
                      error={errors.birth_date?.message} {...register('birth_date')} />
                    <Input id="nationality" label="Nacionalidade" placeholder="Brasileiro"
                      error={errors.nationality?.message} {...register('nationality')} />
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-trail-100">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => step > 0 ? setStep((s) => s - 1) : navigate('/persons')}
                >
                  {step === 0 ? 'Cancelar' : '← Voltar'}
                </Button>
                {isLastStep ? (
                  <Button type="submit" loading={isSubmitting}>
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

function StepHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-2">
      <h2 className="font-display text-xl font-bold text-trail-900 uppercase tracking-wide">{title}</h2>
      <p className="text-sm text-trail-500 mt-1">{sub}</p>
    </div>
  );
}
