import { STATUS_META } from '@/lib/data';
import type { DocumentStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

export function StatusBadge({
  status,
  className,
}: {
  status: DocumentStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        'w-fit inline-flex items-center rounded-sm border px-2 py-1 text-xs font-medium line-clamp-1',
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}
