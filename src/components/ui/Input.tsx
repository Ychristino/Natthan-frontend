import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className = '', ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-trail-700 uppercase tracking-wide">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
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
        <label htmlFor={id} className="text-sm font-semibold text-trail-700 uppercase tracking-wide">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        className={[
          'w-full px-3 py-2.5 text-sm border-2 rounded-md bg-white text-trail-900',
          'placeholder-trail-400 resize-y min-h-[80px] transition-colors',
          'focus:outline-none focus:ring-0 focus:border-copper-500',
          error ? 'border-red-500' : 'border-trail-300',
          className,
        ].join(' ')}
        {...props}
      />
      {error && <span className="text-xs text-red-600 font-medium">{error}</span>}
    </div>
  )
);
Textarea.displayName = 'Textarea';
