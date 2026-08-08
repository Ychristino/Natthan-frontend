export type DocumentType = 'cpf' | 'cnpj' | 'rg' | 'cnh' | 'passport' | 'state_registration';

export const DOC_LABELS: Record<string, string> = {
  cpf: 'CPF', cnpj: 'CNPJ', rg: 'RG', cnh: 'CNH',
  passport: 'Passaporte', state_registration: 'Inscrição Estadual',
};

export const DOC_TYPES_ALL = ['cpf', 'cnpj', 'rg', 'cnh', 'passport', 'state_registration'];

export interface AddressResponse {
  id: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  zip_code: string;
  city: {
    id: string;
    name: string;
    state: {
      id: string;
      name: string;
      code: string;
      country: { id: string; name: string; code: string };
    };
  };
}

export interface DocumentResponse {
  id: string;
  type: DocumentType;
  value: string;
}

export interface ContactResponse {
  id:    string;
  type:  'email' | 'phone' | 'whatsapp';
  value: string;
}

export interface NationalityResponse {
  id:   string;
  name: string;
  code: string;
}

export interface Person {
  id: string;
  full_name: string;
  birth_date?: string;
  nationality?: NationalityResponse;
  addresses?: AddressResponse[];
  documents?: DocumentResponse[];
  contacts?: ContactResponse[];
  created_at: string;
  updated_at: string;
}

export interface PersonListResponse {
  data: Person[];
  total: number;
  page: number;
  limit: number;
}

export interface LookupResponse {
  found: boolean;
  person_id?: string;
  full_name?: string;
}

export interface Country {
  id: string;
  name: string;
  code: string;
}

export interface State {
  id: string;
  name: string;
  code: string;
  country_id: string;
}

export interface City {
  id: string;
  name: string;
  state_id: string;
}

export interface DocumentInlineRequest {
  type: DocumentType;
  value: string;
}

export interface AddressInlineRequest {
  address_type: 'comercial' | 'residencial';
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  zip_code: string;
  city_id: string;
}

export interface ContactInlineRequest {
  type: 'email' | 'phone' | 'whatsapp';
  value: string;
}

export interface CreatePersonRequest {
  full_name: string;
  birth_date?: string;
  nationality_id?: string;
  documents?: DocumentInlineRequest[];
  addresses?: AddressInlineRequest[];
  contacts?: ContactInlineRequest[];
}

export interface UpdatePersonRequest {
  full_name?: string;
  birth_date?: string;
  nationality_id?: string;
}
