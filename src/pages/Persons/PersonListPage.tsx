import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { personsApi } from '@/services/api/persons.api';
import { PageHeader } from '@/components/shared';
import { Button, SearchInput, FilterChips } from '@/components/ui';
import type { Person } from '@/types/person';

const TYPE_OPTIONS = [
  { label: 'Física',   value: 'individual', activeClass: 'bg-blue-600 border-blue-600 text-white' },
  { label: 'Jurídica', value: 'company',    activeClass: 'bg-purple-600 border-purple-600 text-white' },
];

const TYPE_BADGES: Record<string, string> = {
  individual: 'bg-blue-100 text-blue-700',
  company:    'bg-purple-100 text-purple-700',
};
const TYPE_LABELS: Record<string, string> = {
  individual: 'Física',
  company:    'Jurídica',
};

export default function PersonListPage() {
  const [persons,     setPersons]     = useState<Person[]>([]);
  const [total,       setTotal]       = useState(0);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);
  const [search,      setSearch]      = useState('');
  const [typeFilter,  setTypeFilter]  = useState('');
  const [showInactive, setShowInactive] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await personsApi.list({
        name: search,
        type: typeFilter,
        active: showInactive ? 'false' : 'true',
        page: 1,
        limit: 50,
      });
      setPersons(data.data ?? []);
      setTotal(data.total);
    } catch {
      setError('Erro ao carregar pessoas.');
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, showInactive]);

  useEffect(() => { load(); }, [load]);

  const handleDeactivate = async (id: string) => {
    if (!confirm('Desativar esta pessoa?')) return;
    try {
      await personsApi.deactivate(id);
      setPersons((prev) => prev.filter((p) => p.id !== id));
      setTotal((t) => t - 1);
    } catch {
      setError('Erro ao desativar pessoa.');
    }
  };

  const handleReactivate = async (id: string) => {
    try {
      await personsApi.reactivate(id);
      setPersons((prev) => prev.filter((p) => p.id !== id));
      setTotal((t) => t - 1);
    } catch {
      setError('Erro ao reativar pessoa.');
    }
  };

  return (
    <div>
      <PageHeader
        title="Pessoas"
        subtitle={`${total} registro${total !== 1 ? 's' : ''}${showInactive ? ' inativos' : ''}`}
        action={!showInactive ? <Link to="/persons/new"><Button size="sm">+ Nova pessoa</Button></Link> : undefined}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Buscar por nome..."
        />
        <FilterChips
          options={TYPE_OPTIONS}
          value={typeFilter}
          onChange={setTypeFilter}
          allLabel="Todos"
        />
      </div>

      {/* Toggle inativos */}
      <div className="flex items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => { setShowInactive((v) => !v); setTypeFilter(''); }}
          className={[
            'relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200',
            showInactive ? 'bg-amber-500' : 'bg-trail-300',
          ].join(' ')}
          role="switch"
          aria-checked={showInactive}
        >
          <span className={[
            'pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow ring-0 transition-transform duration-200',
            showInactive ? 'translate-x-4' : 'translate-x-0',
          ].join(' ')} />
        </button>
        <span className="text-sm text-trail-600">
          {showInactive ? 'Mostrando inativos' : 'Mostrar inativos'}
        </span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-4">{error}</div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <span className="animate-spin h-7 w-7 border-2 border-copper-500/30 border-t-copper-500 rounded-full" />
        </div>
      ) : (
        <div className={[
          'bg-white rounded-xl shadow-sm border overflow-hidden',
          showInactive ? 'border-amber-200' : 'border-trail-200',
        ].join(' ')}>
          {showInactive && (
            <div className="bg-amber-50 border-b border-amber-200 px-5 py-2.5 text-xs font-semibold text-amber-700 uppercase tracking-wide">
              Registros inativos — clique em Reativar para restaurar o acesso
            </div>
          )}
          <table className="w-full text-sm">
            <thead className="bg-trail-50 border-b border-trail-200">
              <tr>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs">Nome</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs">Tipo</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs hidden sm:table-cell">Documento</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs hidden md:table-cell">Cidade</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-trail-100">
              {persons.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-trail-400">
                    <div className="flex flex-col items-center gap-2">
                      <svg className="w-8 h-8 text-trail-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>{showInactive ? 'Nenhuma pessoa inativa.' : 'Nenhuma pessoa encontrada.'}</span>
                    </div>
                  </td>
                </tr>
              )}
              {persons.map((p) => (
                <tr key={p.id} className={showInactive ? 'opacity-70 hover:opacity-100 transition-opacity' : 'hover:bg-trail-50/60 transition-colors'}>
                  <td className="px-5 py-3.5 font-medium text-trail-900">
                    {p.full_name}
                    {p.preferred_name && (
                      <span className="ml-2 text-xs text-trail-400">({p.preferred_name})</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${TYPE_BADGES[p.type] ?? ''}`}>
                      {TYPE_LABELS[p.type] ?? p.type}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-trail-500 font-mono text-xs hidden sm:table-cell">
                    {p.documents?.[0]
                      ? `${p.documents[0].type.toUpperCase()} ${p.documents[0].value}`
                      : <span className="text-trail-300">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-trail-500 text-xs hidden md:table-cell">
                    {p.address?.city
                      ? `${p.address.city.name} / ${p.address.city.state.code}`
                      : <span className="text-trail-300">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    {showInactive ? (
                      <button
                        onClick={() => handleReactivate(p.id)}
                        className="text-xs text-green-600 hover:text-green-700 font-semibold"
                      >
                        Reativar
                      </button>
                    ) : (
                      <>
                        <Link
                          to={`/persons/${p.id}/edit`}
                          className="text-xs text-copper-600 hover:text-copper-700 font-semibold mr-4"
                        >
                          Editar
                        </Link>
                        <button
                          onClick={() => handleDeactivate(p.id)}
                          className="text-xs text-red-400 hover:text-red-600 font-semibold"
                        >
                          Desativar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
