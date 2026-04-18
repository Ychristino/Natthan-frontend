import { useState, useEffect, useRef } from 'react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Buscar...',
  debounceMs = 450,
  className = '',
}: SearchInputProps) {
  const [local, setLocal] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Sync if parent resets the value
  useEffect(() => { setLocal(value); }, [value]);

  const emit = (v: string) => {
    clearTimeout(timer.current);
    if (v === '') { onChange(''); return; }
    timer.current = setTimeout(() => onChange(v), debounceMs);
  };

  const handleChange = (v: string) => { setLocal(v); emit(v); };
  const handleClear  = () => { setLocal(''); onChange(''); };

  return (
    <div className={`relative flex-1 min-w-0 ${className}`}>
      {/* Search icon */}
      <svg
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-trail-400"
        fill="none" stroke="currentColor" viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
      </svg>

      <input
        type="text"
        value={local}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder}
        className={[
          'w-full pl-10 text-sm bg-white rounded-xl border-2 transition-all',
          'focus:outline-none focus:border-copper-500 focus:shadow-[0_0_0_3px_rgba(234,88,12,0.08)]',
          'placeholder-trail-400 text-trail-900',
          local ? 'pr-9 border-copper-400' : 'pr-4 border-trail-300',
          'py-2.5',
        ].join(' ')}
      />

      {/* Clear button */}
      {local && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-trail-300 hover:bg-trail-400 flex items-center justify-center transition-colors"
          aria-label="Limpar busca"
        >
          <svg className="w-3 h-3 text-trail-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
