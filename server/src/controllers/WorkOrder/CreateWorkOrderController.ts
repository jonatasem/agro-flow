import { prisma } from "../../prisma/index.js";

// Interface for sector payload data
export interface SectorDataProps {
  setor: string;
  qth: string;
  city: string;
  operatorId?: string | undefined;
  qruDescricao: string;
}

// Interface for CreateWorkOrderService parameters
export interface CreateWorkOrderProps {
  equipmentId: string;
  setores: SectorDataProps[];
  criadoPor: string;
}

// Standard Prisma include structure for work order responses
const WORK_ORDER_INCLUDE = {
  equipment: true,
  setores: {
    include: {
      operator: true,
      criador: { select: { id: true, name: true, role: true } },
      tecnicoResponsavel: { select: { id: true, name: true, role: true } },
    },
  },
} as const;

export class CreateWorkOrderService {
  async execute({ equipmentId, setores, criadoPor }: CreateWorkOrderProps) {
    // Ensures at least one sector is provided even if called outside HTTP validation
    if (setores.length === 0) {
      throw new Error("Informe ao menos um setor para a ordem de serviço.");
    }

    // Verifies that the creator collaborator exists
    const creator = await prisma.collaborator.findUnique({
      where: { id: criadoPor },
    });
    if (!creator) {
      throw new Error("Usuário criador não encontrado.");
    }

    // Verifies that the target equipment exists
    const equipment = await prisma.equipment.findUnique({
      where: { id: equipmentId },
    });
    if (!equipment) {
      throw new Error("Equipamento não encontrado.");
    }

    // Resolves each operator by ID or registration, caching repeated lookups
    const operatorCache = new Map<string, string>();
    const resolvedOperatorIds: string[] = [];

    for (const item of setores) {
      if (!item.operatorId) {
        throw new Error(
          "Selecione um operador para o setor (o banco exige operador vinculado).",
        );
      }

      const cachedId = operatorCache.get(item.operatorId);
      if (cachedId) {
        resolvedOperatorIds.push(cachedId);
        continue;
      }

      const operator =
        (await prisma.operator.findUnique({
          where: { id: item.operatorId },
        })) ??
        (await prisma.operator.findUnique({
          where: { registration: item.operatorId },
        }));

      if (!operator) {
        throw new Error(
          `Operador não encontrado para o identificador "${item.operatorId}".`,
        );
      }

      operatorCache.set(item.operatorId, operator.id);
      resolvedOperatorIds.push(operator.id);
    }

    // Checks if there is already an open work order for this equipment
    const activeWorkOrder = await prisma.workOrder.findFirst({
      where: {
        equipmentId: equipment.id,
        status: "ABERTA",
      },
    });

    const sectorsToCreate = setores.map((item, idx) => ({
      operatorId: resolvedOperatorIds[idx]!,
      setor: item.setor.trim(),
      qruDescricao: item.qruDescricao.trim(),
      qth: item.qth.trim(),
      city: item.city.trim(),
      criadoPorId: criadoPor,
      status: "AGUARDANDO_MANUTENCAO",
    }));

    // Appends new sectors when an open work order already exists
    if (activeWorkOrder) {
      await prisma.sectorService.createMany({
        data: sectorsToCreate.map((s) => ({
          ...s,
          workOrderId: activeWorkOrder.id,
        })),
      });

      const updated = await prisma.workOrder.findUnique({
        where: { id: activeWorkOrder.id },
        include: WORK_ORDER_INCLUDE,
      });

      if (!updated) {
        throw new Error("Ordem de Serviço não encontrada após atualização.");
      }

      return updated;
    }

    // Creates a new open work order with its initial sectors
    return prisma.workOrder.create({
      data: {
        equipmentId: equipment.id,
        status: "ABERTA",
        setores: {
          create: sectorsToCreate,
        },
      },
      include: WORK_ORDER_INCLUDE,
    });
  }
}