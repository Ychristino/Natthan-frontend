import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { servicesApi } from '@/services/api/services.api';
import { useDebounce } from '@/hooks/useDebounce';
import { usePagination } from '@/hooks/usePagination';
import { PageHeader, Pagination, LoadingSpinner } from '@/components/shared';
import { Button, Input, Modal } from '@/components/ui';
import type { Service } from '@/types/service';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function ServiceListPage() {
  const navigate = useNavigate();
  const [services,      setServices]      = useState<Service[]>([]);
  const [total,         setTotal]         = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState<string | null>(null);
  const [search,        setSearch]        = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const { page, limit, goToPage, reset } = usePagination(20);
  const [deleteTarget,  setDeleteTarget]  = useState<Service | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await servicesApi.list({ name: debouncedSearch || undefined, page, limit });
      setServices(result.data);
      setTotal(result.total);
    } catch {
      setError('Não foi possível carregar os serviços.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, limit]);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await servicesApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      fetchServices();
    } catch {
      setError('Não foi possível remover o serviço.');
      setDeleteTarget(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Serviços"
        subtitle="Gerencie os serviços oferecidos"
        action={<Button onClick={() => navigate('/services/new')}>+ Novo serviço</Button>}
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
        {loading ? <LoadingSpinner /> : services.length === 0 ? (
          <div className="text-center py-12 text-trail-400 text-sm font-display tracking-wide uppercase">
            Nenhum serviço encontrado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px]">
              <thead>
                <tr style={{ background: 'linear-gradient(90deg, #1a140e 0%, #241e16 100%)' }}>
                  {['Código', 'Nome', 'Valor', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-trail-300 uppercase tracking-wider font-display">
                      {h}
                    </th>
                  ))}
                </tr>
                <tr><td colSpan={5} className="h-0.5 p-0" style={{ background: 'linear-gradient(90deg, #c2440a, #ea7a35, transparent)' }} /></tr>
              </thead>
              <tbody className="divide-y divide-trail-100">
                {services.map((svc) => (
                  <tr key={svc.id} className="hover:bg-copper-50 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-trail-400">{svc.service_code}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-trail-900">{svc.name}</td>
                    <td className="px-4 py-3 text-sm font-bold text-copper-600">{currency.format(svc.price)}</td>
                    <td className="px-4 py-3">
                      <span className={[
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border',
                        svc.active
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-trail-100 text-trail-500 border-trail-200',
                      ].join(' ')}>
                        {svc.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-end">
                        <Button variant="secondary" size="sm" onClick={() => navigate(`/services/${svc.id}/edit`)}>Editar</Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(svc)}>Remover</Button>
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

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remover serviço"
        footer={<>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleteLoading}>Remover</Button>
        </>}>
        Tem certeza que deseja remover <strong className="text-trail-900">{deleteTarget?.name}</strong>? Esta ação não pode ser desfeita.
      </Modal>
    </>
  );
}
