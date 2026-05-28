import type { Priority } from '../data/mock';

const config: Record<Priority, { label: string; classes: string; dot: string }> = {
  critical: {
    label: 'Crítico',
    classes: 'bg-red-100 text-red-700 border border-red-200',
    dot: 'bg-red-500 animate-pulse',
  },
  high: {
    label: 'Urgente',
    classes: 'bg-orange-100 text-orange-700 border border-orange-200',
    dot: 'bg-orange-500',
  },
  medium: {
    label: 'Moderado',
    classes: 'bg-amber-100 text-amber-700 border border-amber-200',
    dot: 'bg-amber-500',
  },
  low: {
    label: 'Baixo',
    classes: 'bg-green-100 text-green-700 border border-green-200',
    dot: 'bg-green-500',
  },
};

interface Props {
  priority: Priority;
  size?: 'sm' | 'md';
}

export default function PriorityBadge({ priority, size = 'md' }: Props) {
  const c = config[priority];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${c.classes} ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}
