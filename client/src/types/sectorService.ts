import type { Collaborator } from "./collaborator";
import type { Equipment } from "./equipment";
import type { Operator } from "./operator";

export const SETORES = [
  "Agricultura de Precisão",
  "Mecânica",
  "Elétrica",
  "Hidráulica",
  "Geral",
] as const;

export type Setor = (typeof SETORES)[number];

export const CITIES = [
  "Lucélia - SP",
  "Adamantina - SP",
  "Salmourão - SP",
  "Dracena - SP",
] as const;

export type City = (typeof CITIES)[number];

export type SectorStatus =
  | "AGUARDANDO_MANUTENCAO"
  | "EM_MANUTENCAO"
  | "PAUSADO"
  | "FINALIZADO";

export type WorkOrderStatus = "ABERTA" | "EM_ANDAMENTO" | "FINALIZADA";

// Pause log entry associated with a sector maintenance service
export interface ServicePause {
  id: string;
  sectorServiceId: string;
  motivo?: string | null;
  pausedAt: string;
  resumedAt?: string | null;
}

// Individual sector maintenance item belonging to a work order
export interface SectorService {
  id: string;
  workOrderId: string;
  operatorId?: string | null;
  setor: string;
  status: SectorStatus;
  qruDescricao: string;
  solucaoTecnico?: string | null;
  tipoCausa?: string | null;
  motivoPausa?: string | null;
  qth: string;
  city: string;
  criadoPorId: string;
  tecnicoResponsavelId?: string | null;
  dataCriacao: string;
  dataInicioManutencao?: string | null;
  dataFimManutencao?: string | null;
  tempoManutencao?: number | null;
  operator?: Operator | null;
  criador?: Collaborator;
  tecnicoResponsavel?: Collaborator | null;
  pauses?: ServicePause[];
}

// Root work order entity grouping equipment and sector services
export interface WorkOrder {
  id: string;
  equipmentId: string;
  operatorId?: string;
  status: WorkOrderStatus;
  createdAt: string;
  updatedAt?: string;
  equipment: Equipment;
  operator?: Operator | Collaborator | null;
  setores: SectorService[];
}

// Payload item used when creating a new sector service
export interface CreateSectorInput {
  setor: string;
  qth: string;
  city: string;
  operatorId?: string | undefined;
  qruDescricao: string;
}

// Payload used when creating a new work order
export interface CreateWorkOrderInput {
  equipmentId: string;
  setores: CreateSectorInput[];
}

// Payload used when updating an existing sector service
export type UpdateSectorInput = Partial<{
  setor: string;
  qruDescricao: string;
  qth: string;
  city: string;
  operatorId: string;
  motivoPausa: string;
  solucaoTecnico: string;
  tipoCausa: string;
  status: SectorStatus;
  tecnicoResponsavelId: string;
}>;