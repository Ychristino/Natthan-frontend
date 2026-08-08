import { z } from 'zod';

export const serviceSchema = z.object({
  service_code: z.string().min(1, 'Obrigatório').max(100),
  name:         z.string().min(2, 'Mínimo 2 caracteres').max(255),
  description:  z.string().max(1000).optional(),
  price:        z.coerce.number().min(0.01, 'Deve ser maior que zero'),
});
export type ServiceFormData = z.infer<typeof serviceSchema>;

export interface Service {
  id:           string;
  service_code: string;
  name:         string;
  description:  string;
  price:        number;
  active:       boolean;
  created_at:   string;
  updated_at:   string;
}

export interface CreateServiceRequest {
  service_code:  string;
  name:          string;
  description?:  string;
  price:         number;
}

export interface UpdateServiceRequest {
  service_code?: string;
  name?:         string;
  description?:  string;
  price?:        number;
}

export interface ServiceListParams {
  name?:  string;
  page:   number;
  limit:  number;
}
