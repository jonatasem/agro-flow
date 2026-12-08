import { api } from "./api";
import type {
  CreateWorkOrderInput,
  SectorService,
  UpdateSectorInput,
  WorkOrder,
  WorkOrderStatus,
} from "@/types/sectorService";

export interface FinishSectorPayload {
  solucaoTecnico: string;
  tipoCausa?: string | undefined;
}

// Trims string values on sector creation inputs while keeping optional properties clean
function sanitizeCreatePayload(
  payload: CreateWorkOrderInput,
): CreateWorkOrderInput {
  return {
    equipmentId: payload.equipmentId.trim(),
    setores: payload.setores.map((sector) => ({
      setor: sector.setor.trim(),
      qth: sector.qth.trim(),
      city: sector.city.trim(),
      qruDescricao: sector.qruDescricao.trim(),
      ...(sector.operatorId ? { operatorId: sector.operatorId.trim() } : {}),
    })),
  };
}

// Trims string values on sector updates when provided
function sanitizeUpdateSectorPayload(
  payload: UpdateSectorInput,
): UpdateSectorInput {
  return {
    ...payload,
    ...(payload.setor !== undefined ? { setor: payload.setor.trim() } : {}),
    ...(payload.qruDescricao !== undefined
      ? { qruDescricao: payload.qruDescricao.trim() }
      : {}),
    ...(payload.qth !== undefined ? { qth: payload.qth.trim() } : {}),
    ...(payload.city !== undefined ? { city: payload.city.trim() } : {}),
    ...(payload.operatorId !== undefined
      ? { operatorId: payload.operatorId.trim() }
      : {}),
    ...(payload.motivoPausa !== undefined
      ? { motivoPausa: payload.motivoPausa.trim() }
      : {}),
    ...(payload.solucaoTecnico !== undefined
      ? { solucaoTecnico: payload.solucaoTecnico.trim() }
      : {}),
    ...(payload.tipoCausa !== undefined
      ? { tipoCausa: payload.tipoCausa.trim() }
      : {}),
  };
}

// API client for work orders and sector maintenance workflow transitions
export const workOrderService = {
  getAll: async (status?: WorkOrderStatus): Promise<WorkOrder[]> => {
    const { data } = await api.get<WorkOrder[]>("/work-order", {
      params: status ? { status } : undefined,
    });
    return data;
  },

  getById: async (id: string): Promise<WorkOrder> => {
    const { data } = await api.get<WorkOrder>(`/work-order/${id}`);
    return data;
  },

  create: async (payload: CreateWorkOrderInput): Promise<WorkOrder> => {
    const { data } = await api.post<WorkOrder>(
      "/work-order",
      sanitizeCreatePayload(payload),
    );
    return data;
  },

  updateSector: async (
    sectorId: string,
    payload: UpdateSectorInput,
  ): Promise<SectorService> => {
    const { data } = await api.put<SectorService>(
      `/sector-service/${sectorId}`,
      sanitizeUpdateSectorPayload(payload),
    );
    return data;
  },

  deleteSector: async (sectorId: string): Promise<void> => {
    await api.delete(`/sector-service/${sectorId}`);
  },

  startSector: async (sectorServiceId: string): Promise<SectorService> => {
    const { data } = await api.put<SectorService>(
      `/sector-service/${sectorServiceId}/start`,
    );
    return data;
  },

  pauseSector: async (
    sectorServiceId: string,
    motivoPausa: string,
  ): Promise<SectorService> => {
    const { data } = await api.put<SectorService>(
      `/sector-service/${sectorServiceId}/pause`,
      {
        reason: "OUTRO_MOTIVO",
        description: motivoPausa.trim(),
      },
    );
    return data;
  },

  resumeSector: async (sectorServiceId: string): Promise<SectorService> => {
    const { data } = await api.put<SectorService>(
      `/sector-service/${sectorServiceId}/resume`,
    );
    return data;
  },

  finishSector: async (
    sectorServiceId: string,
    payload: FinishSectorPayload,
  ): Promise<SectorService> => {
    const { data } = await api.put<SectorService>(
      `/sector-service/${sectorServiceId}/finish`,
      {
        solucaoTecnico: payload.solucaoTecnico.trim(),
        ...(payload.tipoCausa !== undefined
          ? { tipoCausa: payload.tipoCausa.trim() }
          : {}),
      },
    );
    return data;
  },
};