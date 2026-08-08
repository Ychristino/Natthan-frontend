export type MovementType = 'in' | 'out' | 'adjustment';

export interface StockItem {
  id: string;
  product_id: string;
  product_code: string;
  product_name: string;
  quantity: number;
  last_movement_at?: string;
  updated_at: string;
}

export interface StockMovement {
  id: string;
  product_id: string;
  product_code: string;
  product_name: string;
  type: MovementType;
  quantity: number;
  service_order_id?: string;
  created_by_username: string;
  created_at: string;
}

export interface StockListResponse {
  data: StockItem[];
  total: number;
  page: number;
  limit: number;
}

export interface MovementListResponse {
  data: StockMovement[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateMovementRequest {
  product_id: string;
  type: MovementType;
  quantity: number;
}

export const MOVEMENT_LABELS: Record<MovementType, string> = {
  in:         'Entrada',
  out:        'Saída',
  adjustment: 'Ajuste',
};

export const MOVEMENT_COLORS: Record<MovementType, string> = {
  in:         'bg-green-50 text-green-700 border-green-200',
  out:        'bg-red-50 text-red-600 border-red-200',
  adjustment: 'bg-amber-50 text-amber-700 border-amber-200',
};
