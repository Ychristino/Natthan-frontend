import { z } from 'zod';
import { isValidCPF, isValidCNPJ } from '@/utils/masks';

export const loginSchema = z.object({
  email:    z.string().min(1, 'Obrigatório').email('Email inválido'),
  password: z.string().min(1, 'Obrigatório').min(6, 'Mínimo 6 caracteres'),
});
export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  document_type:  z.string().min(1, 'Selecione o tipo'),
  document_value: z.string().min(1, 'Obrigatório'),
  full_name:      z.string().min(2, 'Mínimo 2 caracteres').max(255),
  preferred_name: z.string().max(100).optional(),
  username:       z.string().min(3, 'Mínimo 3 caracteres').max(50),
  email:          z.string().email('Email inválido'),
  password:       z.string().min(6, 'Mínimo 6 caracteres'),
}).superRefine((data, ctx) => {
  const add = (message: string) =>
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['document_value'], message });
  const digits = data.document_value.replace(/\D/g, '');
  if (data.document_type === 'cpf'  && !isValidCPF(data.document_value))  add('CPF inválido');
  if (data.document_type === 'cnpj' && !isValidCNPJ(data.document_value)) add('CNPJ inválido');
  if (data.document_type === 'cnh'  && digits.length !== 11)               add('CNH inválida — 11 dígitos');
  if (data.document_type === 'rg'   && digits.length < 7)                  add('RG inválido');
});
export type RegisterFormData = z.infer<typeof registerSchema>;

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  full_name: string;
  preferred_name?: string;
  document_type?: string;
  document_value?: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface User {
  id: string;
  person_id: string;
  username: string;
  email: string;
  role: 'admin' | 'manager' | 'user' | 'visitor';
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export type UserManagement = User;

export interface UserListResponse {
  data: User[];
  total: number;
  page: number;
  limit: number;
}
