interface ChipOption {
  label: string;
  value: string;
  activeClass?: string; // custom active bg/text, e.g. 'bg-red-100 text-red-700 border-red-300'
}

interface FilterChipsProps {
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
  allLabel?: string;
}

export function FilterChips({ options, value, onChange, allLabel = 'Todos' }: FilterChipsProps) {
  const all: ChipOption[] = [{ label: allLabel, value: '' }, ...options];

  return (
    <div className="flex gap-2 flex-wrap">
      {all.map((opt) => {
        const isActive = value === opt.value;
        const activeClass = opt.activeClass ?? 'bg-copper-600 border-copper-600 text-white';
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={[
              'px-3 py-1.5 rounded-full text-xs font-bold border-2 transition-all',
              'font-display uppercase tracking-wide whitespace-nowrap',
              isActive
                ? activeClass
                : 'bg-white border-trail-300 text-trail-500 hover:border-copper-400 hover:text-trail-700',
            ].join(' ')}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
