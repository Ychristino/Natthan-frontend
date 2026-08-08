import { useState, useEffect, useCallback } from 'react';
import { authApi } from '@/services/api/auth.api';
import { PageHeader } from '@/components/shared';
import { Button, SearchInput, FilterChips, Modal } from '@/components/ui';
import type { User, UserRole } from '@/types/auth';

const ROLES: UserRole[] = ['admin', 'employee', 'visitor'];

const ROLE_LABELS: Record<UserRole, string> = {
  admin:    'Admin',
  employee: 'Funcionário',
  visitor:  'Visitante',
};

const ROLE_BADGE: Record<UserRole, string> = {
  admin:    'bg-red-100 text-red-700',
  employee: 'bg-blue-100 text-blue-700',
  visitor:  'bg-trail-100 text-trail-600',
};

const ROLE_CHIPS = [
  { label: 'Admin',       value: 'admin',    activeClass: 'bg-red-600 border-red-600 text-white' },
  { label: 'Funcionário', value: 'employee', activeClass: 'bg-blue-600 border-blue-600 text-white' },
  { label: 'Visitante',   value: 'visitor',  activeClass: 'bg-trail-500 border-trail-500 text-white' },
];

export default function UsersPage() {
  const [users,        setUsers]        = useState<User[]>([]);
  const [total,        setTotal]        = useState(0);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState<string | null>(null);
  const [search,       setSearch]       = useState('');
  const [roleFilter,   setRoleFilter]   = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [updatingId,   setUpdatingId]   = useState<string | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<User | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await authApi.listUsers({
        name:   search,
        role:   roleFilter,
        active: showInactive ? 'false' : 'true',
        page:   1,
        limit:  50,
      });
      setUsers(data.data ?? []);
      setTotal(data.total);
    } catch {
      setError('Erro ao carregar usuários.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, showInactive]);

  useEffect(() => { load(); }, [load]);

  const handleRoleChange = async (user: User, newRole: UserRole) => {
    if (user.role === newRole) return;
    setUpdatingId(user.id);
    try {
      await authApi.removeRole(user.id, user.role);
      const updated = await authApi.addRole(user.id, newRole);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
    } catch {
      setError('Erro ao atualizar permissão.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    setUpdatingId(deactivateTarget.id);
    try {
      await authApi.deactivateUser(deactivateTarget.id);
      setUsers((prev) => prev.filter((u) => u.id !== deactivateTarget.id));
      setTotal((t) => t - 1);
      setDeactivateTarget(null);
    } catch {
      setError('Erro ao desativar usuário.');
      setDeactivateTarget(null);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReactivate = async (userId: string) => {
    setUpdatingId(userId);
    try {
      await authApi.reactivateUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setTotal((t) => t - 1);
    } catch {
      setError('Erro ao reativar usuário.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Gestão de Usuários"
        subtitle={`${total} usuário${total !== 1 ? 's' : ''}${showInactive ? ' inativos' : ''}`}
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Buscar por nome ou email..."
        />
        {!showInactive && (
          <FilterChips
            options={ROLE_CHIPS}
            value={roleFilter}
            onChange={setRoleFilter}
            allLabel="Todos"
          />
        )}
      </div>

      <div className="flex items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => { setShowInactive((v) => !v); setRoleFilter(''); }}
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
              Usuários inativos — clique em Reativar para restaurar o acesso
            </div>
          )}
          <table className="w-full text-sm">
            <thead className="bg-trail-50 border-b border-trail-200">
              <tr>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs">Usuário</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs hidden sm:table-cell">Email</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs">Perfil</th>
                <th className="text-left px-5 py-3.5 font-semibold text-trail-500 uppercase tracking-wide text-xs">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-trail-100">
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-trail-400">
                    <div className="flex flex-col items-center gap-2">
                      <svg className="w-8 h-8 text-trail-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                      <span>{showInactive ? 'Nenhum usuário inativo.' : 'Nenhum usuário encontrado.'}</span>
                    </div>
                  </td>
                </tr>
              )}
              {users.map((u) => (
                <tr key={u.id} className={showInactive ? 'opacity-70 hover:opacity-100 transition-opacity' : 'hover:bg-trail-50/60 transition-colors'}>
                  <td className="px-5 py-3.5 font-medium text-trail-900">{u.username}</td>
                  <td className="px-5 py-3.5 text-trail-500 hidden sm:table-cell">{u.email}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${ROLE_BADGE[u.role as UserRole] ?? ''}`}>
                      {ROLE_LABELS[u.role as UserRole] ?? u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    {showInactive ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleReactivate(u.id)}
                          disabled={updatingId === u.id}
                          className="text-xs text-green-600 hover:text-green-700 font-semibold disabled:opacity-50"
                        >
                          Reativar
                        </button>
                        {updatingId === u.id && (
                          <span className="animate-spin h-4 w-4 border-2 border-green-500/30 border-t-green-500 rounded-full" />
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap">
                        <select
                          value={u.role}
                          disabled={updatingId === u.id}
                          onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                          className="px-2.5 py-1.5 text-xs border-2 border-trail-300 rounded-lg focus:outline-none focus:border-copper-500 bg-white disabled:opacity-50 transition-colors"
                        >
                          {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                        </select>
                        <button
                          onClick={() => setDeactivateTarget(u)}
                          disabled={updatingId === u.id}
                          className="text-xs text-red-400 hover:text-red-600 font-semibold disabled:opacity-50"
                        >
                          Desativar
                        </button>
                        {updatingId === u.id && (
                          <span className="animate-spin h-4 w-4 border-2 border-copper-500/30 border-t-copper-500 rounded-full" />
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={!!deactivateTarget}
        onClose={() => setDeactivateTarget(null)}
        title="Desativar usuário"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeactivateTarget(null)}>Cancelar</Button>
            <Button variant="danger" onClick={handleDeactivate} loading={updatingId === deactivateTarget?.id}>
              Desativar
            </Button>
          </>
        }
      >
        Tem certeza que deseja desativar o usuário{' '}
        <strong className="text-trail-900">{deactivateTarget?.username}</strong>?
        O acesso será bloqueado imediatamente.
      </Modal>
    </div>
  );
}
