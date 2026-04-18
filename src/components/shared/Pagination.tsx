import { Button } from '@/components/ui';

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, limit, total, onPageChange }: PaginationProps) {
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  const totalPages = Math.ceil(total / limit);

  if (total === 0) return null;

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t-2 border-trail-200 bg-trail-50">
      <span className="text-sm text-trail-500 font-medium">
        {start}–{end} de {total}
      </span>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
          ← Anterior
        </Button>
        <Button variant="secondary" size="sm" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
          Próximo →
        </Button>
      </div>
    </div>
  );
}
