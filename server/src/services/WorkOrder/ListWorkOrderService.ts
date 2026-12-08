import { prisma } from "../../prisma/index.js";

// Interface for ListWorkOrderService parameters
export interface ListWorkOrderProps {
  status?: string | undefined;
}

export class ListWorkOrderService {
  async execute({ status }: ListWorkOrderProps) {
    // Applies uppercase status filter when provided
    const whereClause = status ? { status: status.toUpperCase() } : {};

    // Fetches work orders with equipment and sector relations ordered by newest first
    return prisma.workOrder.findMany({
      where: whereClause,
      include: {
        equipment: true,
        setores: {
          include: {
            operator: true,
            criador: { select: { id: true, name: true, role: true } },
            tecnicoResponsavel: { select: { id: true, name: true, role: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }
}