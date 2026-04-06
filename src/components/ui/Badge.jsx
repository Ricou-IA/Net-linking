import { cn } from '@/lib/utils';

const variants = {
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  yellow: 'bg-amber-50 text-amber-700 border-amber-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  gray: 'bg-surface-100 text-surface-600 border-surface-200',
};

export function Badge({ variant = 'gray', children, className }) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
      variants[variant],
      className,
    )}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    active: { variant: 'green', label: 'Actif' },
    lost: { variant: 'red', label: 'Perdu' },
    pending: { variant: 'yellow', label: 'En attente' },
    archived: { variant: 'gray', label: 'Archivé' },
    deleted: { variant: 'red', label: 'Supprimé' },
  };
  const { variant, label } = map[status] || map.active;
  return <Badge variant={variant}>{label}</Badge>;
}

export function AnchorIndicator({ status }) {
  return (
    <span className={cn(
      'inline-block w-3 h-3 rounded-full',
      status === 'green' ? 'bg-success' : 'bg-danger',
    )} />
  );
}
