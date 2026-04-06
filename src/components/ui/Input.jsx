import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export const Input = forwardRef(({ className, label, error, ...props }, ref) => (
  <div className="space-y-1">
    {label && <label className="block text-sm font-medium text-surface-700">{label}</label>}
    <input
      ref={ref}
      className={cn(
        'w-full rounded-lg border px-3 py-2 text-sm transition-colors',
        'bg-white text-surface-900 placeholder:text-surface-400',
        'focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent',
        error ? 'border-danger' : 'border-surface-300',
        className,
      )}
      {...props}
    />
    {error && <p className="text-xs text-danger">{error}</p>}
  </div>
));

Input.displayName = 'Input';

export const Textarea = forwardRef(({ className, label, error, ...props }, ref) => (
  <div className="space-y-1">
    {label && <label className="block text-sm font-medium text-surface-700">{label}</label>}
    <textarea
      ref={ref}
      className={cn(
        'w-full rounded-lg border px-3 py-2 text-sm transition-colors resize-y min-h-[80px]',
        'bg-white text-surface-900 placeholder:text-surface-400',
        'focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent',
        error ? 'border-danger' : 'border-surface-300',
        className,
      )}
      {...props}
    />
    {error && <p className="text-xs text-danger">{error}</p>}
  </div>
));

Textarea.displayName = 'Textarea';
