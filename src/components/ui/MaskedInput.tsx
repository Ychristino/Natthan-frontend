import { forwardRef, useRef, useEffect, useCallback, type ChangeEvent, type InputHTMLAttributes } from 'react';
import { maskValue } from '@/utils/masks';

interface MaskedInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  mask?: string | null;
  label?: string;
  error?: string;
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
          <label htmlFor={id} className="text-sm font-semibold text-trail-700 uppercase tracking-wide">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          value={value}
          onChange={handleChange}
          className={[
            'w-full px-3 py-2.5 text-sm border-2 rounded-md bg-white text-trail-900',
            'placeholder-trail-400 transition-colors',
            'focus:outline-none focus:ring-0 focus:border-copper-500',
            error ? 'border-red-500' : 'border-trail-300',
            className,
          ].join(' ')}
          {...props}
        />
        {error && <span className="text-xs text-red-600 font-medium">{error}</span>}
      </div>
    );
  }
);
MaskedInput.displayName = 'MaskedInput';
