import { useState, useEffect, useRef, type KeyboardEvent } from 'react';
import { categoriesApi } from '@/services/api/categories.api';
import type { Category, CategoryType } from '@/types/category';

interface CategoryPickerProps {
  categoryType: CategoryType;
  value:        string;
  onChange:     (id: string) => void;
  onBlur?:      () => void;
  error?:       string;
  label?:       string;
}

export function CategoryPicker({ categoryType, value, onChange, onBlur, error, label = 'Categoria' }: CategoryPickerProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search,     setSearch]     = useState('');
  const [open,       setOpen]       = useState(false);
  const [loading,    setLoading]    = useState(true);
  const [creating,   setCreating]   = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLInputElement>(null);

  useEffect(() => {
    categoriesApi.list({ type: categoryType })
      .then((list) => setCategories(list.sort((a, b) => a.name.localeCompare(b.name))))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [categoryType]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch('');
        onBlur?.();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onBlur]);

  const selected   = categories.find((c) => c.id === value) ?? null;
  const trimmed    = search.trim();
  const filtered   = trimmed
    ? categories.filter((c) => c.name.toLowerCase().includes(trimmed.toLowerCase()))
    : categories;
  const exactMatch = categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase());
  const canCreate  = trimmed.length >= 2 && !exactMatch;

  const handleSelect = (cat: Category) => {
    onChange(cat.id);
    setSearch('');
    setOpen(false);
  };

  const handleCreate = async () => {
    if (!trimmed || creating) return;
    setCreating(true);
    try {
      const cat = await categoriesApi.create({ name: trimmed, type: categoryType });
      setCategories((prev) => [...prev, cat].sort((a, b) => a.name.localeCompare(b.name)));
      onChange(cat.id);
      setSearch('');
      setOpen(false);
    } catch {
      // keep open for retry
    } finally {
      setCreating(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') { setOpen(false); setSearch(''); return; }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered.length === 1) handleSelect(filtered[0]);
      else if (canCreate) handleCreate();
    }
  };

  const openInput = () => {
    onChange('');
    setSearch('');
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const triggerBorder = error
    ? 'border-red-400'
    : open
      ? 'border-copper-500 shadow-glow-copper'
      : 'border-trail-300';

  return (
    <div className="flex flex-col gap-1.5 relative" ref={wrapperRef}>
      {label && (
        <label className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">
          {label}
        </label>
      )}

      <div className={`min-h-[42px] border rounded-md transition-all duration-150 px-3 py-2 flex items-center gap-1.5 flex-wrap bg-white ${triggerBorder}`}>
        {value ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-copper-50 text-copper-800 rounded-md text-xs font-semibold border border-copper-200">
            {selected?.name ?? '…'}
            <button
              type="button"
              onClick={openInput}
              className="text-copper-400 hover:text-copper-700 leading-none transition-colors"
              aria-label="Remover categoria"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        ) : (
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={loading ? 'Carregando...' : 'Buscar ou criar categoria...'}
            disabled={loading}
            className="flex-1 min-w-[120px] text-sm bg-transparent outline-none text-trail-900 placeholder-trail-400"
          />
        )}
      </div>

      {open && !value && (
        <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-white border border-trail-200 rounded-md shadow-card-lg overflow-hidden">
          <div className="max-h-52 overflow-y-auto">
            {filtered.length === 0 && !canCreate && (
              <p className="px-3 py-3 text-sm text-trail-400 italic">Nenhuma categoria encontrada</p>
            )}
            {filtered.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelect(cat)}
                className="w-full text-left px-3 py-2.5 text-sm text-trail-800 hover:bg-copper-50 hover:text-copper-900 transition-colors"
              >
                {cat.name}
              </button>
            ))}
          </div>
          {canCreate && (
            <div className="border-t border-trail-100">
              <button
                type="button"
                onClick={handleCreate}
                disabled={creating}
                className="w-full text-left px-3 py-2.5 text-xs font-bold font-display uppercase tracking-wider text-copper-600 hover:bg-copper-50 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
                {creating ? 'Criando...' : `Criar "${trimmed}"`}
              </button>
            </div>
          )}
        </div>
      )}

      {error && <span className="text-[11px] text-red-500 font-medium">{error}</span>}
    </div>
  );
}
