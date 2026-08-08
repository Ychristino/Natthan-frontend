import { useState, useEffect, useCallback } from 'react';
import { stockApi } from '@/services/api/stock.api';
import { useDebounce } from '@/hooks/useDebounce';
import { usePagination } from '@/hooks/usePagination';
import { PageHeader, Pagination, LoadingSpinner } from '@/components/shared';
import { Button, Input, Modal } from '@/components/ui';
import type { StockItem, StockMovement, MovementType } from '@/types/stock';
import { MOVEMENT_LABELS, MOVEMENT_COLORS } from '@/types/stock';

// ─── helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso?: string) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

function QtyBadge({ qty }: { qty: number }) {
  const color =
    qty === 0 ? 'bg-red-50 text-red-600 border-red-200'
    : qty <= 3  ? 'bg-amber-50 text-amber-700 border-amber-200'
    :              'bg-green-50 text-green-700 border-green-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${color}`}>
      {qty}
    </span>
  );
}

// ─── Movement modal ───────────────────────────────────────────────────────────

type ModalState = { productId: string; productName: string; type: MovementType } | null;

const TYPE_OPTS: { value: MovementType; label: string; desc: string }[] = [
  { value: 'in',         label: 'Entrada',  desc: 'Adicionar unidades ao estoque'         },
  { value: 'out',        label: 'Saída',    desc: 'Remover unidades do estoque'           },
  { value: 'adjustment', label: 'Ajuste',   desc: 'Definir a quantidade exata no estoque' },
];

function MovementModal({
  state,
  onClose,
  onSuccess,
}: {
  state: ModalState;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [movType, setMovType] = useState<MovementType>('in');
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state) {
      setMovType(state.type);
      setQuantity('');
      setError(null);
    }
  }, [state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(quantity, 10);
    if (!qty || qty < 1) { setError('Informe uma quantidade válida (mínimo 1).'); return; }
    if (!state) return;

    setLoading(true);
    setError(null);
    try {
      await stockApi.createMovement({ product_id: state.productId, type: movType, quantity: qty });
      onSuccess();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Erro ao registrar movimentação.');
    } finally {
      setLoading(false);
    }
  };

  const selectedOpt = TYPE_OPTS.find((o) => o.value === movType)!;
  const label = movType === 'adjustment' ? 'Nova quantidade em estoque' : 'Quantidade';

  return (
    <Modal
      isOpen={!!state}
      onClose={onClose}
      title={`Movimentação — ${state?.productName ?? ''}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSubmit} loading={loading}>Confirmar</Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Type selector */}
        <div>
          <p className="text-xs font-bold font-display text-trail-500 uppercase tracking-[0.1em] mb-2">Tipo</p>
          <div className="grid grid-cols-3 gap-2">
            {TYPE_OPTS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMovType(opt.value)}
                className={[
                  'flex flex-col items-center gap-1 px-3 py-2.5 rounded-lg border-2 text-xs font-bold transition-colors',
                  movType === opt.value
                    ? 'border-copper-500 bg-copper-50 text-copper-700'
                    : 'border-trail-200 bg-white text-trail-500 hover:border-trail-300',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-trail-400 mt-1.5">{selectedOpt.desc}</p>
        </div>

        {/* Quantity */}
        <div>
          <label className="block text-xs font-bold font-display text-trail-500 uppercase tracking-[0.1em] mb-1">
            {label} *
          </label>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder={movType === 'adjustment' ? 'Ex: 20' : 'Ex: 5'}
            className="w-full px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white"
            autoFocus
          />
        </div>

        {error && (
          <p className="text-xs text-red-600 font-medium bg-red-50 border border-red-200 rounded px-3 py-2">{error}</p>
        )}
      </form>
    </Modal>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function StockPage() {
  // Stock list state
  const [items, setItems]         = useState<StockItem[]>([]);
  const [total, setTotal]         = useState(0);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [search, setSearch]       = useState('');
  const debouncedSearch           = useDebounce(search, 300);
  const { page, limit, goToPage, reset } = usePagination(20);

  // Movements state
  const [movements, setMovements]         = useState<StockMovement[]>([]);
  const [movementsLoading, setMovLoading] = useState(true);

  // Modal
  const [modal, setModal] = useState<ModalState>(null);

  const fetchStock = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await stockApi.list({ name: debouncedSearch || undefined, page, limit });
      setItems(result.data ?? []);
      setTotal(result.total);
    } catch {
      setError('Não foi possível carregar o estoque.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, limit]);

  const fetchMovements = useCallback(async () => {
    setMovLoading(true);
    try {
      const result = await stockApi.listMovements({ page: 1, limit: 15 });
      setMovements(result.data ?? []);
    } catch {
      // non-critical — silently fail
    } finally {
      setMovLoading(false);
    }
  }, []);

  useEffect(() => { fetchStock(); }, [fetchStock]);
  useEffect(() => { fetchMovements(); }, [fetchMovements]);

  const handleModalSuccess = () => {
    setModal(null);
    fetchStock();
    fetchMovements();
  };

  const openModal = (item: StockItem, type: MovementType) =>
    setModal({ productId: item.product_id, productName: item.product_name, type });

  return (
    <>
      <PageHeader
        title="Estoque"
        subtitle="Controle de entrada, saída e ajuste de produtos"
        action={
          <Button onClick={() => setModal({ productId: '', productName: 'Produto', type: 'in' })}>
            + Registrar movimentação
          </Button>
        }
      />

      {/* Search */}
      <div className="mb-4">
        <Input
          placeholder="Buscar por produto ou código..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); reset(); }}
          className="w-full sm:max-w-xs"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-4 font-medium">
          {error}
        </div>
      )}

      {/* Stock table */}
      <div className="bg-white rounded-xl shadow-card border border-trail-200 overflow-hidden mb-8" style={{ borderLeft: '3px solid #ea580c' }}>
        {loading ? <LoadingSpinner /> : items.length === 0 ? (
          <div className="text-center py-12 text-trail-400 text-sm font-display tracking-wide uppercase">
            Nenhum produto em estoque.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr style={{ background: 'linear-gradient(90deg, #1a140e 0%, #241e16 100%)' }}>
                  {['Código', 'Produto', 'Qtd. atual', 'Última movimentação', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-trail-300 uppercase tracking-wider font-display">
                      {h}
                    </th>
                  ))}
                </tr>
                <tr>
                  <td colSpan={5} className="h-0.5 p-0" style={{ background: 'linear-gradient(90deg, #c2440a, #ea7a35, transparent)' }} />
                </tr>
              </thead>
              <tbody className="divide-y divide-trail-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-copper-50 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-trail-400">{item.product_code}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-trail-900">{item.product_name}</td>
                    <td className="px-4 py-3">
                      <QtyBadge qty={item.quantity} />
                    </td>
                    <td className="px-4 py-3 text-xs text-trail-400">{formatDate(item.last_movement_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5 justify-end">
                        <Button variant="secondary" size="sm" onClick={() => openModal(item, 'in')}>
                          + Entrada
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openModal(item, 'out')}>
                          − Saída
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openModal(item, 'adjustment')}>
                          Ajuste
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && total > 0 && (
          <Pagination page={page} limit={limit} total={total} onPageChange={goToPage} />
        )}
      </div>

      {/* Recent movements */}
      <div>
        <h2 className="font-display text-sm font-bold text-trail-500 uppercase tracking-[0.12em] mb-3">
          Movimentações recentes
        </h2>

        <div className="bg-white rounded-xl shadow-card border border-trail-200 overflow-hidden" style={{ borderLeft: '3px solid #ea580c' }}>
          {movementsLoading ? <LoadingSpinner /> : movements.length === 0 ? (
            <div className="text-center py-10 text-trail-400 text-sm font-display tracking-wide uppercase">
              Nenhuma movimentação registrada.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px]">
                <thead>
                  <tr style={{ background: 'linear-gradient(90deg, #1a140e 0%, #241e16 100%)' }}>
                    {['Produto', 'Tipo', 'Quantidade', 'Registrado por', 'Data'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold text-trail-300 uppercase tracking-wider font-display">
                        {h}
                      </th>
                    ))}
                  </tr>
                  <tr>
                    <td colSpan={5} className="h-0.5 p-0" style={{ background: 'linear-gradient(90deg, #c2440a, #ea7a35, transparent)' }} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-trail-100">
                  {movements.map((m) => (
                    <tr key={m.id} className="hover:bg-copper-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold text-trail-900">{m.product_name}</p>
                        <p className="text-xs font-mono text-trail-400">{m.product_code}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${MOVEMENT_COLORS[m.type]}`}>
                          {MOVEMENT_LABELS[m.type]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-trail-800">
                        {m.type === 'out' ? '−' : '+'}{m.quantity}
                      </td>
                      <td className="px-4 py-3 text-xs text-trail-500">{m.created_by_username}</td>
                      <td className="px-4 py-3 text-xs text-trail-400">{formatDate(m.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <MovementModal
        state={modal}
        onClose={() => setModal(null)}
        onSuccess={handleModalSuccess}
      />
    </>
  );
}
