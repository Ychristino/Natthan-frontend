import { z } from 'zod';
import { isValidCPF, isValidCNPJ } from '@/utils/masks';

export const personFormSchema = z.object({
  type:           z.enum(['individual', 'company']),
  full_name:      z.string().min(2, 'Mínimo 2 caracteres').max(255),
  preferred_name: z.string().max(100).optional(),
  doc_type:       z.string().optional(),
  doc_value:      z.string().optional(),
  street:         z.string().min(1, 'Obrigatório').max(255),
  number:         z.string().min(1, 'Obrigatório').max(20),
  complement:     z.string().max(100).optional(),
  neighborhood:   z.string().min(1, 'Obrigatório').max(100),
  zip_code:       z.string().min(1, 'Obrigatório').max(10),
  country_id:     z.string().min(1, 'Selecione o país'),
  state_id:       z.string().min(1, 'Selecione o estado'),
  city_id:        z.string().min(1, 'Selecione a cidade'),
  birth_date:     z.string().optional(),
  nationality:    z.string().max(100).optional(),
}).superRefine((data, ctx) => {
  const add = (path: string, message: string) =>
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

  if (data.doc_type && data.doc_value) {
    const digits = data.doc_value.replace(/\D/g, '');
    if (data.doc_type === 'cpf'  && !isValidCPF(data.doc_value))  add('doc_value', 'CPF inválido');
    if (data.doc_type === 'cnpj' && !isValidCNPJ(data.doc_value)) add('doc_value', 'CNPJ inválido');
    if (data.doc_type === 'cnh'  && digits.length !== 11)          add('doc_value', 'CNH inválida — 11 dígitos');
    if (data.doc_type === 'rg'   && digits.length < 7)             add('doc_value', 'RG inválido');
  }

  if (data.zip_code && data.zip_code.replace(/\D/g, '').length !== 8) {
    add('zip_code', 'CEP inválido');
  }
});

export type PersonFormData = z.infer<typeof personFormSchema>;

export type StepKey = 'type' | 'ident' | 'address' | 'personal';

export interface StepDef {
  key: StepKey;
  label: string;
  description: string;
  fields: (keyof PersonFormData)[];
}

export const PERSON_FORM_STEPS: StepDef[] = [
  { key: 'type',     label: 'Tipo',          description: 'Física ou jurídica',         fields: ['type'] },
  { key: 'ident',    label: 'Identificação', description: 'Nome e documento',            fields: ['full_name'] },
  { key: 'address',  label: 'Endereço',      description: 'Localização',                fields: ['country_id', 'state_id', 'city_id', 'street', 'number', 'neighborhood', 'zip_code'] },
  { key: 'personal', label: 'Dados pessoais',description: 'Nascimento e nacionalidade', fields: [] },
];
