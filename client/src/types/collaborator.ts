// System user / collaborator entity
export interface Collaborator {
  id: string;
  name: string;
  role: string;
  registration: string;
  city: string;
  sector: string;
  status?: boolean;
  createdAt: string;
  updatedAt?: string;
}