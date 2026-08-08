import type { DocumentType } from './person';

export interface DraftDocument {
  type: DocumentType;
  value: string;
}

export interface DraftContact {
  type: 'email' | 'phone' | 'whatsapp';
  value: string;
}

export interface DraftAddress {
  address_type: 'comercial' | 'residencial';
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  zip_code: string;
  country_id: string;
  state_id: string;
  city_id: string;
}

export type StepKey = 'type' | 'ident' | 'contacts' | 'address' | 'personal';

export interface StepDef {
  key: StepKey;
  label: string;
  description: string;
}

export const PERSON_FORM_STEPS: StepDef[] = [
  { key: 'type',     label: 'Tipo',          description: 'Física ou jurídica' },
  { key: 'ident',    label: 'Identificação', description: 'Nome e documentos' },
  { key: 'contacts', label: 'Contatos',      description: 'Telefone e email' },
  { key: 'address',  label: 'Endereço',      description: 'Localização' },
  { key: 'personal', label: 'Dados pessoais',description: 'Nascimento e origem' },
];
