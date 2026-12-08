import { api } from "./api";
import type { Collaborator } from "@/types/collaborator";

export type CreateCollaboratorInput = Omit<
  Collaborator,
  "id" | "createdAt" | "updatedAt"
> & {
  password: string;
};

export type UpdateCollaboratorInput = Partial<CreateCollaboratorInput>;

// Trims string fields when present while preserving optional values
function sanitizeCollaboratorPayload<T extends UpdateCollaboratorInput>(
  payload: T,
): T {
  return {
    ...payload,
    ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
    ...(payload.role !== undefined ? { role: payload.role.trim() } : {}),
    ...(payload.registration !== undefined
      ? { registration: payload.registration.trim() }
      : {}),
    ...(payload.city !== undefined ? { city: payload.city.trim() } : {}),
    ...(payload.sector !== undefined ? { sector: payload.sector.trim() } : {}),
  };
}

// CRUD client for collaborator accounts and role management
export const collaboratorService = {
  getAll: async (): Promise<Collaborator[]> => {
    const { data } = await api.get<Collaborator[]>("/collaborator");
    return data;
  },

  create: async (payload: CreateCollaboratorInput): Promise<Collaborator> => {
    const { data } = await api.post<Collaborator>(
      "/collaborator",
      sanitizeCollaboratorPayload(payload),
    );
    return data;
  },

  update: async (
    id: string,
    payload: UpdateCollaboratorInput,
  ): Promise<Collaborator> => {
    const { data } = await api.put<Collaborator>(
      `/collaborator/${id}`,
      sanitizeCollaboratorPayload(payload),
    );
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/collaborator/${id}`);
  },
};