// Machine or fleet operator entity
export interface Operator {
  id: string;
  name: string;
  registration: string;
  city: string;
  status?: boolean;
  createdAt: string;
  updatedAt?: string;
}