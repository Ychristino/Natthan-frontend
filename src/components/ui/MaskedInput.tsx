import { forwardRef, useRef, useEffect, useCallback, type ChangeEvent, type InputHTMLAttributes } from 'react';
import { maskValue } from '@/utils/masks';

interface MaskedInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  mask?:    string | null;
  label?:   string;
  error?:   string;
  onChange?: (value: string) => void;
}

export const MaskedInput = forwardRef<HTMLInputElement, MaskedInputProps>(
  ({ mask, label, error, id, className = '', value = '', onChange, ...props }, ref) => {
    const prevRef = useRef<string>(typeof value === 'string' ? value : '');

    useEffect(() => {
      prevRef.current = typeof value === 'string' ? value : '';
    }, [value]);

    const handleChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
      if (!mask) {
        onChange?.(e.target.value);
        return;
      }
      const masked = maskValue(e.target.value, prevRef.current, mask);
      prevRef.current = masked;
      onChange?.(masked);
    }, [mask, onChange]);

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
          value={value}
          onChange={handleChange}
          className={[
            'w-full px-3 py-2.5 text-sm rounded-md bg-white text-trail-900',
            'placeholder-trail-400 transition-all duration-150 outline-none',
            'border focus:shadow-glow-copper',
            error
              ? 'border-red-400 focus:border-red-500 focus:shadow-glow-red'
              : 'border-trail-300 focus:border-copper-500',
            className,
          ].join(' ')}
          {...props}
        />
        {error && <span className="text-[11px] text-red-500 font-medium">{error}</span>}
      </div>
    );
  }
);
MaskedInput.displayName = 'MaskedInput';
