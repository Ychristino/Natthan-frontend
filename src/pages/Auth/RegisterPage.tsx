import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi } from '@/services/api/auth.api';
import { personsApi } from '@/services/api/persons.api';
import { useAuthStore } from '@/store/auth.store';
import { Button, Input, Select, MaskedInput } from '@/components/ui';
import { registerSchema } from '@/types/auth';
import { DOC_LABELS } from '@/types/person';
import { DOC_MASKS, DOC_PLACEHOLDERS } from '@/utils/masks';
import type { RegisterFormData } from '@/types/auth';

export default function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);

  const [serverError, setServerError] = useState<string | null>(null);
  const [lookupMsg,   setLookupMsg]   = useState<string | null>(null);
  const [lookingUp,   setLookingUp]   = useState(false);
  const [personFound, setPersonFound] = useState(false);

  const { register, handleSubmit, setValue, getValues, watch, control, formState: { errors, isSubmitting } } =
    useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const docType = watch('document_type') ?? '';

  const handleDocumentBlur = async () => {
    const value = getValues('document_value')?.trim();
    const type  = getValues('document_type');
    if (!value || !type) return;

    setLookingUp(true);
    setLookupMsg(null);
    setPersonFound(false);

    try {
      const result = await personsApi.lookup(value);
      if (result.found && result.full_name) {
        setValue('full_name', result.full_name, { shouldValidate: true });
        setPersonFound(true);
        setLookupMsg('Pessoa encontrada no sistema. Os dados foram preenchidos — você pode alterá-los se necessário.');
      } else {
        setLookupMsg(null);
      }
    } catch {
      // not found or error — user fills manually
    } finally {
      setLookingUp(false);
    }
  };

  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null);
    try {
      const resp = await authApi.register({
        username:       data.username,
        email:          data.email,
        password:       data.password,
        full_name:      data.full_name,
        preferred_name: data.preferred_name,
        document_type:  data.document_type,
        document_value: data.document_value,
      });
      setSession(resp.access_token, resp.refresh_token, resp.user);
      navigate('/');
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? 'Erro ao criar conta. Tente novamente.');
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="mb-7">
        <h1 className="font-display text-6xl font-bold tracking-[0.25em] uppercase text-trail-900" style={{ lineHeight: 1 }}>
          NATTHAN
        </h1>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1 w-10 bg-copper-500" />
          <div className="h-1 w-4 bg-copper-300" />
          <div className="h-1 w-2 bg-copper-200" />
          <span className="ml-2 text-trail-500 text-xs tracking-[0.25em] uppercase font-display">Criar Conta</span>
        </div>
      </div>

      <div className="bg-white rounded-r-lg shadow-xl overflow-hidden flex" style={{ borderLeft: '5px solid #ea580c' }}>
        <div className="flex-1 px-8 py-7">
          {serverError && (
            <div className="bg-red-50 border border-red-200 rounded px-3 py-2.5 text-sm text-red-700 mb-5 font-medium">
              {serverError}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Document lookup */}
            <div className="grid grid-cols-5 gap-2">
              <div className="col-span-2">
                <Controller
                  name="document_type"
                  control={control}
                  render={({ field }) => (
                    <Select
                      id="document_type"
                      label="Tipo"
                      value={field.value ?? ''}
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      placeholder="Tipo"
                      error={errors.document_type?.message}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                        setValue('document_value', '');
                      }}
                    >
                      {Object.entries(DOC_LABELS).map(([v, l]) => (
                        <option key={v} value={v}>{l}</option>
                      ))}
                    </Select>
                  )}
                />
              </div>
              <div className="col-span-3">
                <Controller
                  name="document_value"
                  control={control}
                  render={({ field }) => (
                    <MaskedInput
                      id="document_value"
                      label="Número"
                      mask={DOC_MASKS[docType] ?? null}
                      placeholder={DOC_PLACEHOLDERS[docType] ?? '000.000.000-00'}
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      onBlur={handleDocumentBlur}
                      ref={field.ref}
                      error={errors.document_value?.message}
                    />
                  )}
                />
              </div>
            </div>

            {lookingUp && (
              <p className="text-xs text-trail-500 -mt-2">Buscando...</p>
            )}
            {lookupMsg && (
              <div className={`text-xs px-3 py-2 rounded border -mt-2 ${personFound ? 'bg-green-50 border-green-200 text-green-700' : 'bg-trail-50 border-trail-200 text-trail-600'}`}>
                {lookupMsg}
              </div>
            )}

            <Input id="full_name" label="Nome completo" placeholder="João da Silva" error={errors.full_name?.message} {...register('full_name')} />
            <Input id="preferred_name" label="Apelido / Nome preferido" placeholder="João" error={errors.preferred_name?.message} {...register('preferred_name')} />

            <div className="border-t border-trail-100 pt-4">
              <Input id="username" label="Usuário" placeholder="joao.silva" error={errors.username?.message} {...register('username')} />
              <div className="mt-4">
                <Input id="email" label="Email" type="email" placeholder="seu@email.com" error={errors.email?.message} {...register('email')} />
              </div>
              <div className="mt-4">
                <Input id="password" label="Senha" type="password" placeholder="••••••" error={errors.password?.message} {...register('password')} />
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" fullWidth loading={isSubmitting}>Criar conta</Button>
            </div>
          </form>

          <p className="text-center text-xs text-trail-500 mt-4">
            Já tem conta?{' '}
            <Link to="/login" className="text-copper-600 font-semibold hover:underline">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
