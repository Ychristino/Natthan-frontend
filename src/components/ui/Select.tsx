import { forwardRef, type SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?:       string;
  error?:       string;
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, id, placeholder, children, className = '', ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={[
          'w-full px-3 py-2.5 text-sm rounded-md bg-white text-trail-900',
          'transition-all duration-150 outline-none',
          'border focus:shadow-glow-copper',
          error
            ? 'border-red-400 focus:border-red-500 focus:shadow-glow-red'
            : 'border-trail-300 focus:border-copper-500',
          className,
        ].join(' ')}
        {...props}
      >
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {children}
      </select>
      {error && <span className="text-[11px] text-red-500 font-medium">{error}</span>}
    </div>
  )
);
Select.displayName = 'Select';
