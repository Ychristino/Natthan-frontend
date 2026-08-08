import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsApi } from '@/services/api/products.api';
import { useDebounce } from '@/hooks/useDebounce';
import { usePagination } from '@/hooks/usePagination';
import { PageHeader, Pagination, LoadingSpinner } from '@/components/shared';
import { Button, Input, Modal } from '@/components/ui';
import type { Product } from '@/types';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function ProductListPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const { page, limit, goToPage, reset } = usePagination(20);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await productsApi.list({ name: debouncedSearch || undefined, page, limit });
      setProducts(result.data);
      setTotal(result.total);
    } catch {
      setError('Não foi possível carregar os produtos.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, limit]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await productsApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      fetchProducts();
    } catch {
      setError('Não foi possível remover o produto.');
      setDeleteTarget(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Produtos"
        subtitle="Gerencie seu catálogo de produtos"
        action={<Button onClick={() => navigate('/products/new')}>+ Novo produto</Button>}
      />

      <div className="mb-4">
        <Input placeholder="Buscar por nome..." value={search}
          onChange={(e) => { setSearch(e.target.value); reset(); }} className="w-full sm:max-w-xs" />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-4 font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-card border border-trail-200 overflow-hidden" style={{ borderLeft: '3px solid #ea580c' }}>
        {loading ? <LoadingSpinner /> : products.length === 0 ? (
          <div className="text-center py-12 text-trail-400 text-sm font-display tracking-wide uppercase">
            Nenhum produto encontrado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px]">
              <thead>
                <tr style={{ background: 'linear-gradient(90deg, #1a140e 0%, #241e16 100%)' }}>
                  {['Código', 'Nome', 'Preço de venda', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-trail-300 uppercase tracking-wider font-display">
                      {h}
                    </th>
                  ))}
                </tr>
                <tr><td colSpan={5} className="h-0.5 p-0" style={{ background: 'linear-gradient(90deg, #c2440a, #ea7a35, transparent)' }} /></tr>
              </thead>
              <tbody className="divide-y divide-trail-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-copper-50 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-trail-400">{product.product_code}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-trail-900">{product.name}</td>
                    <td className="px-4 py-3 text-sm font-bold text-copper-600">{currency.format(product.sale_price)}</td>
                    <td className="px-4 py-3">
                      <span className={[
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border',
                        product.active
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-trail-100 text-trail-500 border-trail-200',
                      ].join(' ')}>
                        {product.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-end">
                        <Button variant="secondary" size="sm" onClick={() => navigate(`/products/${product.id}/edit`)}>Editar</Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(product)}>Remover</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && total > 0 && <Pagination page={page} limit={limit} total={total} onPageChange={goToPage} />}
      </div>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remover produto"
        footer={<>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleteLoading}>Remover</Button>
        </>}>
        Tem certeza que deseja remover <strong className="text-trail-900">{deleteTarget?.name}</strong>? Esta ação não pode ser desfeita.
      </Modal>
    </>
  );
}
