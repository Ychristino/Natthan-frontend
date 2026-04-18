import { useState } from 'react';

interface PaginationState {
  page: number;
  limit: number;
}

export function usePagination(initialLimit = 20) {
  const [state, setState] = useState<PaginationState>({
    page: 1,
    limit: initialLimit,
  });

  const goToPage = (page: number) =>
    setState((prev) => ({ ...prev, page }));

  const reset = () =>
    setState({ page: 1, limit: initialLimit });

  return { ...state, goToPage, reset };
}
