import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ordersApi } from '@/services/api/orders.api';
import { useAuthStore } from '@/store/auth.store';
import { PageHeader } from '@/components/shared';
import { Button, SearchInput, FilterChips, Modal } from '@/components/ui';
import type { ServiceOrder, OrderStatus } from '@/types/order';

const STATUS_LABELS: Record<OrderStatus, string> = {
  open:        'Aberta',
  in_progress: 'Em andamento',
  completed:   'Concluída',
  cancelled:   'Cancelada',
};

const STATUS_BADGE: Record<OrderStatus, string> = {
  open:        'bg-trail-100 text-trail-600',
  in_progress: 'bg-blue-100 text-blue-700',
  completed:   'bg-green-100 text-green-700',
  cancelled:   'bg-red-100 text-red-600',
};

const STATUS_CHIPS = [
  { label: 'Aberta',        value: 'open',        activeClass: 'bg-trail-600 border-trail-600 text-white' },
  { label: 'Em andamento',  value: 'in_progress', activeClass: 'bg-blue-600 border-blue-600 text-white' },
  { label: 'Concluída',     value: 'completed',   activeClass: 'bg-green-600 border-green-600 text-white' },
  { label: 'Cancelada',     value: 'cancelled',   activeClass: 'bg-red-600 border-red-600 text-white' },
];

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function OrderListPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const isVisitor = user?.role === 'visitor';

  const [orders,       setOrders]       = useState<ServiceOrder[]>([]);
  const [total,        setTotal]        = useState(0);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState<string | null>(null);
  const [search,       setSearch]       = useState('');
  const [status,       setStatus]       = useState('');
  const [dateFrom,     setDateFrom]     = useState('');
  const [dateTo,       setDateTo]       = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ServiceOrder | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ordersApi.list({ search, status, date_from: dateFrom, date_to: dateTo, page: 1, limit: 50 });
      setOrders(data.data ?? []);
      setTotal(data.total);
    } catch {
      setError('Erro ao carregar ordens de serviço.');
    } finally {
      setLoading(false);
    }
  }, [search, status, dateFrom, dateTo]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await ordersApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      load();
    } catch {
      setError('Erro ao remover ordem de serviço.');
      setDeleteTarget(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleClearDates = () => { setDateFrom(''); setDateTo(''); };

  return (
    <div>
      <PageHeader
        title="Ordens de Serviço"
        subtitle={`${total} ordem${total !== 1 ? 's' : ''}`}
        action={
          !isVisitor
            ? <Button onClick={() => navigate('/orders/new')}>+ Nova OS</Button>
            : undefined
        }
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Buscar por cliente ou funcionário..."
          debounceMs={400}
        />
        <FilterChips
          options={STATUS_CHIPS}
          value={status}
          onChange={setStatus}
          allLabel="Todos"
        />
      </div>

      <div className="flex flex-wrap items-end gap-3 mb-6">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-trail-500 uppercase tracking-wide">De</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            max={dateTo || undefined}
            className="px-3 py-2 text-sm border-2 border-trail-300 rounded-xl bg-white focus:outline-none focus:border-copper-500 transition-colors"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-trail-500 uppercase tracking-wide">Até</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            min={dateFrom || undefined}
            className="px-3 py-2 text-sm border-2 border-trail-300 rounded-xl bg-white focus:outline-none focus:border-copper-500 transition-colors"
          />
        </div>
        {(dateFrom || dateTo) && (
          <button
            type="button"
            onClick={handleClearDates}
            className="text-xs text-trail-500 hover:text-trail-700 underline self-end pb-2"
          >
            Limpar período
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-4">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <span className="animate-spin h-7 w-7 border-2 border-copper-500/30 border-t-copper-500 rounded-full" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-trail-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-trail-50 border-b border-trail-200">
              <tr>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs">OS</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs">Cliente</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs hidden md:table-cell">Funcionário</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs">Status</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs hidden sm:table-cell">Entrada</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs hidden lg:table-cell">Saída</th>
                {!isVisitor && <th className="px-5 py-3.5" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-trail-100">
              {orders.length === 0 && (
                <tr>
                  <td colSpan={isVisitor ? 6 : 7} className="text-center py-12 text-trail-400">
                    <div className="flex flex-col items-center gap-2">
                      <svg className="w-8 h-8 text-trail-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <span>Nenhuma ordem de serviço encontrada.</span>
                    </div>
                  </td>
                </tr>
              )}
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-trail-50/60 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs text-trail-500">
                    {o.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-trail-900">
                    {o.client_name || <span className="text-trail-300 italic">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-trail-600 hidden md:table-cell">
                    {o.employee_username || <span className="text-trail-300 italic">—</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${STATUS_BADGE[o.status]}`}>
                      {STATUS_LABELS[o.status]}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-trail-500 text-xs hidden sm:table-cell whitespace-nowrap">
                    {fmtDateTime(o.entry_date)}
                  </td>
                  <td className="px-5 py-3.5 text-trail-500 text-xs hidden lg:table-cell whitespace-nowrap">
                    {o.exit_date ? fmtDate(o.exit_date) : <span className="text-trail-300">—</span>}
                  </td>
                  {!isVisitor && (
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        onClick={() => navigate(`/orders/${o.id}/edit`)}
                        className="text-xs text-copper-600 hover:text-copper-700 font-semibold mr-4"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => setDeleteTarget(o)}
                        className="text-xs text-red-400 hover:text-red-600 font-semibold"
                      >
                        Remover
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {(dateFrom || dateTo) && orders.length > 0 && (
            <div className="px-5 py-3 bg-trail-50 border-t border-trail-200 text-xs text-trail-500">
              {dateFrom && dateTo
                ? `Período: ${fmtDate(dateFrom)} a ${fmtDate(dateTo)}`
                : dateFrom
                ? `A partir de ${fmtDate(dateFrom)}`
                : `Até ${fmtDate(dateTo)}`}
              {' '}— {total} resultado{total !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Remover ordem de serviço"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button variant="danger" onClick={handleDelete} loading={deleteLoading}>Remover</Button>
          </>
        }
      >
        Tem certeza que deseja remover a ordem{' '}
        <strong className="text-trail-900">{deleteTarget?.id.slice(0, 8).toUpperCase()}</strong>?
        Esta ação não pode ser desfeita.
      </Modal>
    </div>
  );
}
