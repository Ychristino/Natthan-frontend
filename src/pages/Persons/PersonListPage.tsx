import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { personsApi } from '@/services/api/persons.api';
import { PageHeader } from '@/components/shared';
import { Button, SearchInput } from '@/components/ui';
import type { Person } from '@/types/person';

export default function PersonListPage() {
  const [persons, setPersons] = useState<Person[]>([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [search,  setSearch]  = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await personsApi.list({ name: search, page: 1, limit: 50 });
      setPersons(data.data ?? []);
      setTotal(data.total);
    } catch {
      setError('Erro ao carregar pessoas.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir esta pessoa? Esta ação não pode ser desfeita.')) return;
    try {
      await personsApi.deletePerson(id);
      setPersons((prev) => prev.filter((p) => p.id !== id));
      setTotal((t) => t - 1);
    } catch {
      setError('Erro ao excluir pessoa.');
    }
  };

  return (
    <div>
      <PageHeader
        title="Pessoas"
        subtitle={`${total} registro${total !== 1 ? 's' : ''}`}
        action={<Link to="/persons/new"><Button size="sm">+ Nova pessoa</Button></Link>}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Buscar por nome..."
        />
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
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs">Nome</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs hidden sm:table-cell">Documento</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs hidden md:table-cell">Cidade</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-trail-100">
              {persons.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-trail-400">
                    <div className="flex flex-col items-center gap-2">
                      <svg className="w-8 h-8 text-trail-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>Nenhuma pessoa encontrada.</span>
                    </div>
                  </td>
                </tr>
              )}
              {persons.map((p) => (
                <tr key={p.id} className="hover:bg-trail-50/60 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-trail-900">
                    {p.full_name}
                  </td>
                  <td className="px-5 py-3.5 text-trail-500 font-mono text-xs hidden sm:table-cell">
                    {p.documents?.[0]
                      ? `${p.documents[0].type.toUpperCase()} ${p.documents[0].value}`
                      : <span className="text-trail-300">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-trail-500 text-xs hidden md:table-cell">
                    {p.addresses?.[0]?.city
                      ? `${p.addresses[0].city.name} / ${p.addresses[0].city.state.code}`
                      : <span className="text-trail-300">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <Link
                      to={`/persons/${p.id}/edit`}
                      className="text-xs text-copper-600 hover:text-copper-700 font-semibold mr-4"
                    >
                      Editar
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-xs text-red-400 hover:text-red-600 font-semibold"
                    >
                      Excluir
                    </button>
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
