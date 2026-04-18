import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'default' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary:   'bg-copper-600 hover:bg-copper-500 text-white border-transparent shadow-sm',
  secondary: 'bg-white hover:bg-trail-50 text-trail-700 border-trail-300 shadow-sm',
  danger:    'bg-red-600 hover:bg-red-700 text-white border-transparent shadow-sm',
  ghost:     'bg-transparent hover:bg-trail-200 text-trail-500 hover:text-trail-800 border-transparent',
};

const sizeClasses: Record<Size, string> = {
  default: 'px-4 py-2.5 text-sm',
  sm:      'px-3 py-1.5 text-xs',
};

export function Button({
  variant = 'primary',
  size = 'default',
  loading = false,
  fullWidth = false,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={[
        'inline-flex items-center justify-center gap-2 font-bold border-2 rounded-md',
        'uppercase tracking-wide font-display transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-copper-400/50',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="animate-spin h-4 w-4 border-2 border-current/30 border-t-current rounded-full" />
      ) : (
        children
      )}
    </button>
  );
}
