import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size    = 'default' | 'sm' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:  Variant;
  size?:     Size;
  loading?:  boolean;
  fullWidth?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary:   'bg-copper-600 hover:bg-copper-500 active:bg-copper-700 text-white shadow-sm',
  secondary: 'bg-white hover:bg-trail-50 active:bg-trail-100 text-trail-700 border border-trail-300 shadow-sm',
  danger:    'bg-red-600 hover:bg-red-500 active:bg-red-700 text-white shadow-sm',
  ghost:     'bg-transparent hover:bg-trail-200 active:bg-trail-300 text-trail-500 hover:text-trail-800',
};

const sizeClasses: Record<Size, string> = {
  sm:      'px-3 py-1.5 text-[11px]',
  default: 'px-4 py-2.5 text-xs',
  lg:      'px-6 py-3 text-sm',
};

export function Button({
  variant   = 'primary',
  size      = 'default',
  loading   = false,
  fullWidth = false,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={[
        'inline-flex items-center justify-center gap-2 rounded-md',
        'font-display font-bold uppercase tracking-[0.08em]',
        'transition-all duration-150 active:scale-[0.98]',
        'focus:outline-none focus:ring-2 focus:ring-copper-500/30 focus:ring-offset-1',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="animate-spin h-4 w-4 border-2 border-current/20 border-t-current rounded-full" />
      ) : (
        children
      )}
    </button>
  );
}
