import { api } from "./api";
import type { Equipment } from "@/types/equipment";

export type CreateEquipmentInput = Omit<
  Equipment,
  "id" | "createdAt" | "updatedAt"
>;

export type UpdateEquipmentInput = Partial<CreateEquipmentInput>;

// Trims string fields when present while preserving optional values
function sanitizeEquipmentPayload<T extends UpdateEquipmentInput>(
  payload: T,
): T {
  return {
    ...payload,
    ...(payload.fleet !== undefined ? { fleet: payload.fleet.trim() } : {}),
    ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
  };
}

// CRUD client for agricultural equipment and fleet records
export const equipmentService = {
  getAll: async (): Promise<Equipment[]> => {
    const { data } = await api.get<Equipment[]>("/equipment");
    return data;
  },

  create: async (payload: CreateEquipmentInput): Promise<Equipment> => {
    const { data } = await api.post<Equipment>(
      "/equipment",
      sanitizeEquipmentPayload(payload),
    );
    return data;
  },

  update: async (
    id: string,
    payload: UpdateEquipmentInput,
  ): Promise<Equipment> => {
    const { data } = await api.put<Equipment>(
      `/equipment/${id}`,
      sanitizeEquipmentPayload(payload),
    );
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/equipment/${id}`);
  },
};