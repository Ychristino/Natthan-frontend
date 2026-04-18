import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productsApi } from '@/services/api/products.api';
import { PageHeader, LoadingSpinner } from '@/components/shared';
import { Button, Input, Textarea, CategoryPicker } from '@/components/ui';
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
      defaultValues: { category_id: '' },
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
        category_id:    p.category_id,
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

      <div className="bg-white rounded shadow-sm overflow-hidden max-w-2xl" style={{ borderLeft: '4px solid #ea580c' }}>
        <div className="p-6">
          {serverError && (
            <div className="bg-red-50 border-2 border-red-200 text-red-700 text-sm rounded-md px-4 py-3 mb-5 font-medium">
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
              <Input id="purchase_price" label="Preço de custo (R$)" type="number" step="0.01" min="0" placeholder="0,00"
                error={errors.purchase_price?.message} {...register('purchase_price')} />
              <Input id="sale_price" label="Preço de venda (R$)" type="number" step="0.01" min="0.01" placeholder="0,00"
                error={errors.sale_price?.message} {...register('sale_price')} />
            </div>
            <Controller
              name="category_id"
              control={control}
              render={({ field }) => (
                <CategoryPicker
                  label="Categoria"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  error={errors.category_id?.message}
                />
              )}
            />
            <div className="flex justify-end gap-3 pt-2 border-t-2 border-trail-100">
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
