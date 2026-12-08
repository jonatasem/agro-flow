import { api } from "./api";
import type { Operator } from "@/types/operator";

export type CreateOperatorInput = Omit<
  Operator,
  "id" | "createdAt" | "updatedAt"
>;

export type UpdateOperatorInput = Partial<CreateOperatorInput>;

// Trims string fields when present while preserving optional values
function sanitizeOperatorPayload<T extends UpdateOperatorInput>(payload: T): T {
  return {
    ...payload,
    ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
    ...(payload.registration !== undefined
      ? { registration: payload.registration.trim() }
      : {}),
    ...(payload.city !== undefined ? { city: payload.city.trim() } : {}),
  };
}

// CRUD client for machine and fleet operators
export const operatorService = {
  getAll: async (): Promise<Operator[]> => {
    const { data } = await api.get<Operator[]>("/operator");
    return data;
  },

  create: async (payload: CreateOperatorInput): Promise<Operator> => {
    const { data } = await api.post<Operator>(
      "/operator",
      sanitizeOperatorPayload(payload),
    );
    return data;
  },

  update: async (
    id: string,
    payload: UpdateOperatorInput,
  ): Promise<Operator> => {
    const { data } = await api.put<Operator>(
      `/operator/${id}`,
      sanitizeOperatorPayload(payload),
    );
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/operator/${id}`);
  },
};