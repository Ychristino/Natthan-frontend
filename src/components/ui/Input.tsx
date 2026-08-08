import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className = '', ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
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
  )
);
Input.displayName = 'Input';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, className = '', ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        className={[
          'w-full px-3 py-2.5 text-sm rounded-md bg-white text-trail-900',
          'placeholder-trail-400 resize-y min-h-[80px] transition-all duration-150 outline-none',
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
  )
);
Textarea.displayName = 'Textarea';
