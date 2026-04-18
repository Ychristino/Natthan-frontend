import { forwardRef, type SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, id, placeholder, children, className = '', ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-trail-700 uppercase tracking-wide">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={[
          'w-full px-3 py-2.5 text-sm border-2 rounded-md bg-white text-trail-900',
          'transition-colors focus:outline-none focus:ring-0 focus:border-copper-500',
          error ? 'border-red-500' : 'border-trail-300',
          className,
        ].join(' ')}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {children}
      </select>
      {error && <span className="text-xs text-red-600 font-medium">{error}</span>}
    </div>
  )
);
Select.displayName = 'Select';
