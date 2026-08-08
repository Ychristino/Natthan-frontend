export type OrderStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';

export interface OrderProductItem {
  id:         string;
  product_id: string;
  name:       string;
  quantity:   number;
  unit_price: number;
}

export interface OrderServiceItem {
  id:            string;
  service_id:    string;
  name:          string;
  price_applied: number;
  notes?:        string;
}

export interface ServiceOrder {
  id:                string;
  client_id:         string;
  client_name:       string;
  employee_id:       string;
  employee_username: string;
  status:            OrderStatus;
  entry_date:        string;
  exit_date?:        string;
  pay_date?:         string;
  is_paid:           boolean;
  notes?:            string;
  created_at:        string;
  updated_at:        string;
}

export interface ServiceOrderDetail extends ServiceOrder {
  products: OrderProductItem[];
  services: OrderServiceItem[];
}

export interface CreateOrderRequest {
  client_id:    string;
  employee_id?: string;
  status:       OrderStatus;
  entry_date?:  string;
  notes?:       string;
  is_paid?:     boolean;
  pay_date?:    string;
  products?:    { product_id: string; quantity: number; unit_price: number }[];
  services?:    { service_id: string; price_applied: number; notes?: string }[];
}

export interface UpdateOrderRequest {
  status?:    OrderStatus;
  exit_date?: string;
  pay_date?:  string;
  is_paid?:   boolean;
  notes?:     string;
}

export interface OrderListResponse {
  data:  ServiceOrder[];
  total: number;
  page:  number;
  limit: number;
}
