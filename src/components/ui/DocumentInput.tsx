import { forwardRef, useRef, useEffect, useCallback, type ChangeEvent, type InputHTMLAttributes } from 'react';
import { applyDocumentMask, isValidCPF, isValidCNPJ } from '@/utils/masks';

interface DocumentInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?:    string;
  error?:    string;
  onChange?: (value: string) => void;
}

export const DocumentInput = forwardRef<HTMLInputElement, DocumentInputProps>(
  ({ label, error, id, value = '', onChange, onBlur, placeholder, ...props }, ref) => {
    const prevRef = useRef<string>(typeof value === 'string' ? value : '');

    useEffect(() => {
      prevRef.current = typeof value === 'string' ? value : '';
    }, [value]);

    const strValue  = typeof value === 'string' ? value : '';
    const digits    = strValue.replace(/\D/g, '');
    const isCPF     = digits.length <= 11;
    const isComplete = isCPF ? digits.length === 11 : digits.length === 14;
    const isValid   = isComplete && (isCPF ? isValidCPF(strValue) : isValidCNPJ(strValue));
    const isInvalid = isComplete && !isValid;
    const hasFeedback = digits.length > 0;

    const handleChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      let newDigits = raw.replace(/\D/g, '');
      const prevDigits = prevRef.current.replace(/\D/g, '');
      if (newDigits.length === prevDigits.length && raw.length < prevRef.current.length) {
        newDigits = newDigits.slice(0, -1);
      }
      newDigits = newDigits.slice(0, 14);
      const masked = applyDocumentMask(newDigits);
      prevRef.current = masked;
      onChange?.(masked);
    }, [onChange]);

    const resolvedPlaceholder = placeholder ?? (isCPF ? '000.000.000-00' : '00.000.000/0000-00');

    const borderClass = error
      ? 'border-red-400 focus:border-red-500 focus:shadow-glow-red'
      : isValid
        ? 'border-green-400 focus:border-green-500'
        : isInvalid
          ? 'border-red-400 focus:border-red-500 focus:shadow-glow-red'
          : 'border-trail-300 focus:border-copper-500 focus:shadow-glow-copper';

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type="text"
            inputMode="numeric"
            value={strValue}
            onChange={handleChange}
            onBlur={onBlur}
            placeholder={resolvedPlaceholder}
            aria-label={label}
            aria-invalid={isInvalid || !!error}
            aria-describedby={error ? `${id}-error` : undefined}
            className={[
              'w-full px-3 py-2.5 text-sm rounded-md bg-white text-trail-900',
              'placeholder-trail-400 transition-all duration-150 outline-none',
              'border',
              hasFeedback ? 'pr-9' : '',
              borderClass,
            ].join(' ')}
            {...props}
          />
          {hasFeedback && isValid && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 pointer-events-none" aria-hidden="true">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </span>
          )}
          {hasFeedback && isInvalid && !error && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-red-400 pointer-events-none" aria-hidden="true">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </span>
          )}
        </div>
        {error && (
          <span id={`${id}-error`} className="text-[11px] text-red-500 font-medium" role="alert">
            {error}
          </span>
        )}
      </div>
    );
  }
);
DocumentInput.displayName = 'DocumentInput';
