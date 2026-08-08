import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productsApi } from '@/services/api/products.api';
import { PageHeader, LoadingSpinner } from '@/components/shared';
import { Button, Input, Textarea, MonetaryInput } from '@/components/ui';
import { productSchema } from '@/types/product';
import type { ProductFormData } from '@/types/product';

export default function ProductFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const [loadingProduct, setLoadingProduct] = useState(isEditing);
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } =
    useForm<ProductFormData>({
      resolver: zodResolver(productSchema),
      defaultValues: { purchase_price: 0, sale_price: 0 },
    });

  useEffect(() => {
    if (!isEditing) return;
    productsApi.getById(id)
      .then((p) => reset({
        product_code:   p.product_code,
        name:           p.name,
        description:    p.description,
        purchase_price: p.purchase_price,
        sale_price:     p.sale_price,
      }))
      .catch(() => setServerError('Não foi possível carregar o produto.'))
      .finally(() => setLoadingProduct(false));
  }, [id, isEditing, reset]);

  const onSubmit = async (data: ProductFormData) => {
    setServerError(null);
    try {
      if (isEditing) { await productsApi.update(id, data); }
      else           { await productsApi.create(data); }
      navigate('/products');
    } catch {
      setServerError('Ocorreu um erro ao salvar. Tente novamente.');
    }
  };

  if (loadingProduct) return <LoadingSpinner />;

  return (
    <>
      <PageHeader
        title={isEditing ? 'Editar produto' : 'Novo produto'}
        subtitle={isEditing ? 'Altere os dados do produto' : 'Preencha os dados abaixo'}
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
              <Input id="product_code" label="Código" placeholder="EX-001"
                error={errors.product_code?.message} {...register('product_code')} />
              <Input id="name" label="Nome" placeholder="Nome do produto"
                error={errors.name?.message} {...register('name')} />
            </div>
            <Textarea id="description" label="Descrição" placeholder="Descrição opcional"
              error={errors.description?.message} {...register('description')} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Controller
                name="purchase_price"
                control={control}
                render={({ field }) => (
                  <MonetaryInput
                    id="purchase_price"
                    label="Preço de custo"
                    value={field.value ?? 0}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    error={errors.purchase_price?.message}
                  />
                )}
              />
              <Controller
                name="sale_price"
                control={control}
                render={({ field }) => (
                  <MonetaryInput
                    id="sale_price"
                    label="Preço de venda"
                    value={field.value ?? 0}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    error={errors.sale_price?.message}
                  />
                )}
              />
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-trail-200">
              <Button type="button" variant="secondary" onClick={() => navigate('/products')}>Cancelar</Button>
              <Button type="submit" loading={isSubmitting}>
                {isEditing ? 'Salvar alterações' : 'Criar produto'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
