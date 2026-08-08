import { forwardRef, useState, useEffect, useCallback, type KeyboardEvent, type InputHTMLAttributes } from 'react';
import { formatBRL } from '@/utils/masks';

interface MonetaryInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value?:    number;
  label?:    string;
  error?:    string;
  onChange?: (value: number) => void;
}

export const MonetaryInput = forwardRef<HTMLInputElement, MonetaryInputProps>(
  ({ value = 0, label, error, id, onChange, onBlur, ...props }, ref) => {
    const [cents, setCents] = useState(() => Math.round((value ?? 0) * 100));

    useEffect(() => {
      setCents(Math.round((value ?? 0) * 100));
    }, [value]);

    const handleKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        const newCents = Math.min(cents * 10 + Number(e.key), 99999999);
        setCents(newCents);
        onChange?.(newCents / 100);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        const newCents = Math.floor(cents / 10);
        setCents(newCents);
        onChange?.(newCents / 100);
      } else if (e.key === 'Delete') {
        e.preventDefault();
        setCents(0);
        onChange?.(0);
      }
    }, [cents, onChange]);

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          type="text"
          inputMode="numeric"
          value={formatBRL(cents)}
          onChange={() => {}}
          onKeyDown={handleKeyDown}
          onBlur={onBlur}
          aria-label={label}
          aria-describedby={error ? `${id}-error` : undefined}
          className={[
            'w-full px-3 py-2.5 text-sm rounded-md bg-white text-trail-900',
            'placeholder-trail-400 transition-all duration-150 outline-none',
            'border focus:shadow-glow-copper',
            error
              ? 'border-red-400 focus:border-red-500 focus:shadow-glow-red'
              : 'border-trail-300 focus:border-copper-500',
          ].join(' ')}
          {...props}
        />
        {error && (
          <span id={`${id}-error`} className="text-[11px] text-red-500 font-medium" role="alert">
            {error}
          </span>
        )}
      </div>
    );
  }
);
MonetaryInput.displayName = 'MonetaryInput';
