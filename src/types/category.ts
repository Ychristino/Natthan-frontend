export type CategoryType = 'product' | 'service';

export interface Category {
  id:          string;
  name:        string;
  description: string;
  type:        CategoryType;
}
