import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { servicesApi } from '@/services/api/services.api';
import { PageHeader, LoadingSpinner } from '@/components/shared';
import { Button, Input, Textarea, MonetaryInput } from '@/components/ui';
import { serviceSchema } from '@/types/service';
import type { ServiceFormData } from '@/types/service';

export default function ServiceFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const [loadingService, setLoadingService] = useState(isEditing);
  const [serverError,    setServerError]    = useState<string | null>(null);

  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } =
    useForm<ServiceFormData>({
      resolver: zodResolver(serviceSchema),
      defaultValues: { price: 0 },
    });

  useEffect(() => {
    if (!isEditing) return;
    servicesApi.getById(id)
      .then((s) => reset({
        service_code: s.service_code,
        name:         s.name,
        description:  s.description,
        price:        s.price,
      }))
      .catch(() => setServerError('Não foi possível carregar o serviço.'))
      .finally(() => setLoadingService(false));
  }, [id, isEditing, reset]);

  const onSubmit = async (data: ServiceFormData) => {
    setServerError(null);
    try {
      if (isEditing) { await servicesApi.update(id, data); }
      else           { await servicesApi.create(data); }
      navigate('/services');
    } catch {
      setServerError('Ocorreu um erro ao salvar. Tente novamente.');
    }
  };

  if (loadingService) return <LoadingSpinner />;

  return (
    <>
      <PageHeader
        title={isEditing ? 'Editar serviço' : 'Novo serviço'}
        subtitle={isEditing ? 'Altere os dados do serviço' : 'Cadastre um serviço (funilaria, mão de obra, etc.)'}
      />

      <div className="bg-white rounded-xl shadow-card-md overflow-hidden border border-trail-200" style={{ borderLeft: '3px solid #ea580c' }}>
        <div className="p-6 sm:p-8">
          {serverError && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-6 font-medium">
              {serverError}
            </div>
          )}
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input id="service_code" label="Código" placeholder="SVC-001"
                error={errors.service_code?.message} {...register('service_code')} />
              <Input id="name" label="Nome do serviço" placeholder="Funilaria, Mão de obra..."
                error={errors.name?.message} {...register('name')} />
            </div>
            <Textarea id="description" label="Descrição" placeholder="Descrição opcional do serviço"
              error={errors.description?.message} {...register('description')} />
            <Controller
              name="price"
              control={control}
              render={({ field }) => (
                <MonetaryInput
                  id="price"
                  label="Valor do serviço"
                  value={field.value ?? 0}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  error={errors.price?.message}
                />
              )}
            />
            <div className="flex justify-end gap-3 pt-4 border-t border-trail-200">
              <Button type="button" variant="secondary" onClick={() => navigate('/services')}>Cancelar</Button>
              <Button type="submit" loading={isSubmitting}>
                {isEditing ? 'Salvar alterações' : 'Criar serviço'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
