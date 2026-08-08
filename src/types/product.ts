import { z } from 'zod';

export const productSchema = z.object({
  product_code:   z.string().min(1, 'Obrigatório').max(100),
  name:           z.string().min(2, 'Mínimo 2 caracteres').max(255),
  description:    z.string().max(1000).optional(),
  purchase_price: z.coerce.number().min(0, 'Não pode ser negativo').optional(),
  sale_price:     z.coerce.number().min(0.01, 'Deve ser maior que zero'),
});
export type ProductFormData = z.infer<typeof productSchema>;

export interface Product {
  id:             string;
  product_code:   string;
  name:           string;
  description:    string;
  purchase_price: number;
  sale_price:     number;
  active:         boolean;
  created_at:     string;
  updated_at:     string;
}

export interface CreateProductRequest {
  product_code:    string;
  name:            string;
  description?:    string;
  purchase_price?: number;
  sale_price:      number;
}

export interface UpdateProductRequest {
  product_code?:   string;
  name?:           string;
  description?:    string;
  purchase_price?: number;
  sale_price?:     number;
}

export interface ProductListParams {
  name?:  string;
  page:   number;
  limit:  number;
}
