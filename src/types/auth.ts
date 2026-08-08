import { z } from 'zod';
import { isValidCPF, isValidCNPJ } from '@/utils/masks';

export const loginSchema = z.object({
  email:    z.string().min(1, 'Obrigatório').email('Email inválido'),
  password: z.string().min(1, 'Obrigatório').min(6, 'Mínimo 6 caracteres'),
});
export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  document_value: z.string().min(1, 'Obrigatório'),
  full_name:      z.string().min(2, 'Mínimo 2 caracteres').max(255),
  username:       z.string().min(3, 'Mínimo 3 caracteres').max(50),
  email:          z.string().email('Email inválido'),
  password:       z.string().min(6, 'Mínimo 6 caracteres'),
}).superRefine((data, ctx) => {
  const add = (message: string) =>
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['document_value'], message });
  const digits = data.document_value.replace(/\D/g, '');
  if (digits.length === 0) return;
  if (digits.length <= 11) {
    if (!isValidCPF(data.document_value)) add('CPF inválido');
  } else {
    if (!isValidCNPJ(data.document_value)) add('CNPJ inválido');
  }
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
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export type UserRole = 'admin' | 'employee' | 'visitor';

export interface UserRoleEntry {
  role: UserRole;
  active: boolean;
  expiration_date?: string | null;
}

// Shape returned by the API (roles is an array)
export interface ApiUser {
  id: string;
  person_id: string;
  username: string;
  email: string;
  active: boolean;
  roles: UserRoleEntry[];
  created_at: string;
  updated_at: string;
}

// Shape stored in the app (role derived from roles[0])
export interface User {
  id: string;
  person_id: string;
  username: string;
  email: string;
  role: UserRole;
  roles: UserRoleEntry[];
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApiLoginResponse {
  access_token: string;
  refresh_token: string;
  user: ApiUser;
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
