export type OrderStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';

export interface ServiceOrder {
  id: string;
  client_id: string;
  client_name: string;
  employee_id: string;
  employee_username: string;
  status: OrderStatus;
  entry_date: string;
  exit_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderListResponse {
  data: ServiceOrder[];
  total: number;
  page: number;
  limit: number;
}
