import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { ordersApi } from '@/services/api/orders.api';
import { PageHeader } from '@/components/shared';
import type { ServiceOrder, OrderStatus } from '@/types/order';

const STATUS_LABELS: Record<OrderStatus, string> = {
  open:        'Aberta',
  in_progress: 'Em andamento',
  completed:   'Concluída',
  cancelled:   'Cancelada',
};

const STATUS_BADGE: Record<OrderStatus, string> = {
  open:        'bg-trail-100 text-trail-600 border-trail-200',
  in_progress: 'bg-blue-100 text-blue-700 border-blue-200',
  completed:   'bg-green-100 text-green-700 border-green-200',
  cancelled:   'bg-red-100 text-red-600 border-red-200',
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

// ─── Visitor Dashboard ────────────────────────────────────────────────────────

function VisitorDashboard() {
  const navigate = useNavigate();
  const [orders,  setOrders]  = useState<ServiceOrder[]>([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    ordersApi.list({ page: 1, limit: 20 })
      .then((r) => { setOrders(r.data ?? []); setTotal(r.total); })
      .catch(() => setError('Erro ao carregar suas ordens.'))
      .finally(() => setLoading(false));
  }, []);

  const user = useAuthStore((s) => s.user);

  return (
    <>
      <PageHeader
        title="Meu Histórico"
        subtitle={`Bem-vindo, ${user?.username ?? 'visitante'}. Acompanhe suas ordens de serviço.`}
      />

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-4">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <span className="animate-spin h-7 w-7 border-2 border-copper-500/30 border-t-copper-500 rounded-full" />
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-trail-200 shadow-sm p-12 text-center text-trail-400">
          <svg className="w-12 h-12 mx-auto mb-3 text-trail-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="font-display text-sm uppercase tracking-widest">Nenhuma ordem de serviço encontrada.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="bg-white rounded-xl border border-trail-200 shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
              style={{ borderLeft: '3px solid #ea580c' }}
              onClick={() => navigate('/orders')}
            >
              <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-trail-400">{o.id.slice(0, 8).toUpperCase()}</span>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold border ${STATUS_BADGE[o.status]}`}>
                      {STATUS_LABELS[o.status]}
                    </span>
                  </div>
                  <p className="text-sm text-trail-500">
                    Entrada: <span className="font-semibold text-trail-700">{fmtDate(o.entry_date)}</span>
                    {o.exit_date && (
                      <> · Saída: <span className="font-semibold text-trail-700">{fmtDate(o.exit_date)}</span></>
                    )}
                  </p>
                  {o.notes && (
                    <p className="text-xs text-trail-400 mt-1 truncate">{o.notes}</p>
                  )}
                </div>
                <svg className="w-4 h-4 text-trail-400 flex-shrink-0 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          ))}

          {total > orders.length && (
            <p className="text-center text-xs text-trail-400 pt-2">
              Mostrando {orders.length} de {total} ordens.{' '}
              <button
                type="button"
                onClick={() => navigate('/orders')}
                className="text-copper-600 font-semibold hover:underline"
              >
                Ver todas
              </button>
            </p>
          )}
        </div>
      )}
    </>
  );
}

// ─── Employee/Admin Dashboard ──────────────────────────────────────────────────

function StaffDashboard() {
  const user = useAuthStore((s) => s.user);
  const [recentOrders, setRecentOrders] = useState<ServiceOrder[]>([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    openOrders: 0,
    inProgressOrders: 0,
    completedThisMonth: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
    const today = now.toISOString().slice(0, 10);

    Promise.all([
      ordersApi.list({ page: 1, limit: 5 }),
      ordersApi.list({ status: 'open', page: 1, limit: 1 }),
      ordersApi.list({ status: 'in_progress', page: 1, limit: 1 }),
      ordersApi.list({ status: 'completed', date_from: firstDay, date_to: today, page: 1, limit: 1 }),
    ])
      .then(([recent, open, inProg, completed]) => {
        setRecentOrders(recent.data ?? []);
        setStats({
          totalOrders:        recent.total,
          openOrders:         open.total,
          inProgressOrders:   inProg.total,
          completedThisMonth: completed.total,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const STAT_CARDS = [
    {
      label: 'OS em aberto',
      value: loading ? '...' : String(stats.openOrders),
      accent: '#ea580c',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      label: 'Em andamento',
      value: loading ? '...' : String(stats.inProgressOrders),
      accent: '#2563eb',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Concluídas este mês',
      value: loading ? '...' : String(stats.completedThisMonth),
      accent: '#16a34a',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`Bem-vindo, ${user?.username ?? 'usuário'}.`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {STAT_CARDS.map((card) => (
          <div key={card.label} className="bg-white rounded-xl shadow-sm overflow-hidden flex"
            style={{ borderLeft: `4px solid ${card.accent}` }}>
            <div className="flex items-center gap-4 px-5 py-4">
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: `${card.accent}18`, color: card.accent }}>
                {card.icon}
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-trail-900">{card.value}</p>
                <p className="text-sm text-trail-500">{card.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-xl shadow-sm border border-trail-200 overflow-hidden" style={{ borderLeft: '4px solid #ea580c' }}>
        <div className="px-6 py-4 border-b border-trail-100 flex items-center justify-between">
          <p className="font-display text-sm font-bold text-trail-900 uppercase tracking-widest">
            Ordens Recentes
          </p>
          <span className="text-xs text-trail-400">{stats.totalOrders} total</span>
        </div>
        {loading ? (
          <div className="flex justify-center py-10">
            <span className="animate-spin h-6 w-6 border-2 border-copper-500/30 border-t-copper-500 rounded-full" />
          </div>
        ) : recentOrders.length === 0 ? (
          <p className="text-center py-10 text-sm text-trail-400">Nenhuma ordem de serviço ainda.</p>
        ) : (
          <div className="divide-y divide-trail-100">
            {recentOrders.map((o) => (
              <div key={o.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-trail-50/60 transition-colors">
                <span className="font-mono text-xs text-trail-400 w-20 flex-shrink-0">
                  {o.id.slice(0, 8).toUpperCase()}
                </span>
                <span className="flex-1 text-sm font-medium text-trail-900 truncate">{o.client_name || '—'}</span>
                <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${STATUS_BADGE[o.status]}`}>
                  {STATUS_LABELS[o.status]}
                </span>
                <span className="text-xs text-trail-400 hidden sm:block whitespace-nowrap">
                  {fmtDate(o.entry_date)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ─── Entry point ──────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const role = useAuthStore((s) => s.user?.role);
  return role === 'visitor' ? <VisitorDashboard /> : <StaffDashboard />;
}
