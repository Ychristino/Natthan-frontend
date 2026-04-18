import { PageHeader } from '@/components/shared';
import { useAuthStore } from '@/store/auth.store';

const STAT_CARDS = [
  {
    label: 'Produtos ativos', value: '—',
    icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 10V7" /></svg>,
    accent: '#ea580c',
  },
  {
    label: 'Pedidos hoje', value: '—',
    icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
    accent: '#111111',
  },
  {
    label: 'Serviços', value: '—',
    icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
    accent: '#c2410c',
  },
];

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Bem-vindo, ${user?.username ?? 'usuário'}.`} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {STAT_CARDS.map((card) => (
          <div key={card.label} className="bg-white rounded shadow-sm overflow-hidden flex"
            style={{ borderLeft: `4px solid ${card.accent}` }}>
            <div className="flex items-center gap-4 px-5 py-4">
              <div className="p-2.5 rounded" style={{ backgroundColor: `${card.accent}18`, color: card.accent }}>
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

      <div className="bg-white rounded shadow-sm overflow-hidden"
        style={{ borderLeft: '4px solid #ea580c' }}>
        <div className="p-6">
          <p className="font-display text-sm font-bold text-trail-900 uppercase tracking-widest mb-1">
            Em desenvolvimento
          </p>
          <p className="text-sm text-trail-400">
            Pedidos, controle de estoque, serviços e relatórios em breve.
          </p>
        </div>
      </div>
    </>
  );
}
