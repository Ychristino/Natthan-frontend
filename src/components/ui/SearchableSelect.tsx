import { useState, useEffect, useRef, useCallback } from 'react';

interface SearchableSelectProps<T> {
  label: string;
  required?: boolean;
  value: T | null;
  onSelect: (item: T | null) => void;
  onSearch: (query: string) => Promise<T[]>;
  getLabel: (item: T) => string;
  getSublabel?: (item: T) => string | undefined;
  placeholder?: string;
}

export function SearchableSelect<T extends { id: string }>({
  label,
  required,
  value,
  onSelect,
  onSearch,
  getLabel,
  getSublabel,
  placeholder = 'Clique para buscar...',
}: SearchableSelectProps<T>) {
  const [query,   setQuery]   = useState('');
  const [results, setResults] = useState<T[]>([]);
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchSeqRef = useRef(0);

  const runSearch = useCallback((q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const delay = q.length === 0 ? 0 : 300;
    debounceRef.current = setTimeout(() => {
      const seq = ++searchSeqRef.current;
      setLoading(true);
      onSearch(q)
        .then((items) => { if (seq === searchSeqRef.current) setResults(items); })
        .catch(() => { if (seq === searchSeqRef.current) setResults([]); })
        .finally(() => { if (seq === searchSeqRef.current) setLoading(false); });
    }, delay);
  }, [onSearch]);

  // Search whenever query changes
  useEffect(() => {
    if (!open) return;
    runSearch(query);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, open, runSearch]);

  const handleFocus = () => {
    setOpen(true);
    // Immediately show results on click if no query yet
    if (results.length === 0 && !loading) runSearch(query);
  };

  const clear = () => {
    onSelect(null);
    setQuery('');
    setResults([]);
  };

  const select = (item: T) => {
    onSelect(item);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>

      {value ? (
        <div className="flex items-center gap-2 px-3 py-2 border-2 border-copper-300 rounded-md bg-copper-50">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-trail-900 truncate">{getLabel(value)}</p>
            {getSublabel && getSublabel(value) && (
              <p className="text-xs text-trail-400 font-mono truncate">{getSublabel(value)}</p>
            )}
          </div>
          <button type="button" onClick={clear}
            className="text-trail-400 hover:text-trail-700 transition-colors flex-shrink-0 p-0.5" aria-label="Remover">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={handleFocus}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            placeholder={placeholder}
            className="w-full px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white transition-colors"
          />

          {open && (
            <div className="absolute top-full left-0 right-0 z-30 mt-1 bg-white border border-trail-200 rounded-md shadow-lg overflow-hidden max-h-48 overflow-y-auto">
              {loading && (
                <div className="flex items-center gap-2 px-3 py-2.5 text-xs text-trail-400">
                  <span className="animate-spin h-3 w-3 border border-copper-500/30 border-t-copper-500 rounded-full" />
                  Buscando...
                </div>
              )}
              {!loading && results.length === 0 && (
                <p className="px-3 py-2.5 text-xs text-trail-400 italic">Nenhum resultado encontrado</p>
              )}
              {results.map((item) => (
                <button key={item.id} type="button" onMouseDown={() => select(item)}
                  className="w-full text-left px-3 py-2.5 hover:bg-copper-50 transition-colors border-b border-trail-100 last:border-0">
                  <p className="text-sm font-medium text-trail-900">{getLabel(item)}</p>
                  {getSublabel && getSublabel(item) && (
                    <p className="text-xs text-trail-400 font-mono mt-0.5">{getSublabel(item)}</p>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
