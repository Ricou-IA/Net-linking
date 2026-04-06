import { cn } from '@/lib/utils';

const variants = {
  primary: 'bg-primary-500 text-white hover:bg-primary-600 shadow-sm',
  secondary: 'bg-surface-100 text-surface-700 hover:bg-surface-200 border border-surface-300',
  accent: 'bg-accent-500 text-primary-800 hover:bg-accent-600 font-semibold shadow-sm',
  danger: 'bg-danger text-white hover:bg-red-600',
  ghost: 'text-surface-600 hover:bg-surface-100 hover:text-surface-900',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export function Button({ variant = 'primary', size = 'md', className, children, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400',
        'disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
