import { useState, useEffect, useRef, type KeyboardEvent } from 'react';
import { categoriesApi } from '@/services/api/categories.api';
import type { Category } from '@/types/category';

interface CategoryPickerProps {
  value: string;
  onChange: (id: string) => void;
  onBlur?: () => void;
  error?: string;
  label?: string;
}

export function CategoryPicker({ value, onChange, onBlur, error, label = 'Categoria' }: CategoryPickerProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLInputElement>(null);

  useEffect(() => {
    categoriesApi.list()
      .then((list) => setCategories(list.sort((a, b) => a.name.localeCompare(b.name))))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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

  const selected  = categories.find((c) => c.id === value) ?? null;
  const trimmed   = search.trim();
  const filtered  = trimmed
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
      const cat = await categoriesApi.create({ name: trimmed });
      setCategories((prev) => [...prev, cat].sort((a, b) => a.name.localeCompare(b.name)));
      onChange(cat.id);
      setSearch('');
      setOpen(false);
    } catch {
      // keep dropdown open so user can retry
    } finally {
      setCreating(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') { setOpen(false); setSearch(''); return; }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered.length === 1) { handleSelect(filtered[0]); }
      else if (canCreate) { handleCreate(); }
    }
  };

  const openInput = () => {
    onChange('');
    setSearch('');
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const borderClass = error
    ? 'border-red-500'
    : open ? 'border-copper-500' : 'border-trail-300';

  return (
    <div className="flex flex-col gap-1.5 relative" ref={wrapperRef}>
      {label && (
        <label className="text-sm font-semibold text-trail-700 uppercase tracking-wide">{label}</label>
      )}

      <div className={`min-h-[42px] border-2 rounded-md transition-colors px-3 py-2 flex items-center gap-1.5 flex-wrap bg-white ${borderClass}`}>
        {value ? (
          <>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-copper-100 text-copper-800 rounded-full text-sm font-medium border border-copper-200">
              {selected?.name ?? '…'}
              <button
                type="button"
                onClick={openInput}
                className="text-copper-500 hover:text-copper-800 leading-none ml-0.5 font-bold"
                aria-label="Remover categoria"
              >
                ×
              </button>
            </span>
          </>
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
        <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-white border-2 border-trail-300 rounded-md shadow-lg max-h-52 overflow-y-auto">
          {filtered.length === 0 && !canCreate && (
            <p className="px-3 py-2.5 text-sm text-trail-400 italic">Nenhuma categoria encontrada</p>
          )}

          {filtered.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelect(cat)}
              className="w-full text-left px-3 py-2.5 text-sm text-trail-800 hover:bg-copper-50 hover:text-copper-800 transition-colors"
            >
              {cat.name}
            </button>
          ))}

          {canCreate && (
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating}
              className="w-full text-left px-3 py-2.5 text-sm font-semibold text-copper-700 hover:bg-copper-50 transition-colors border-t border-trail-100 flex items-center gap-1.5 disabled:opacity-50"
            >
              <span className="text-lg leading-none text-copper-500">+</span>
              {creating ? 'Criando...' : `Criar "${trimmed}"`}
            </button>
          )}
        </div>
      )}

      {error && <span className="text-xs text-red-600 font-medium">{error}</span>}
    </div>
  );
}
