import { prisma } from "../../prisma/index.js";

// Interface for GetWorkOrderByIdService parameters
export interface GetWorkOrderByIdProps {
  workOrderId: string;
}

export class GetWorkOrderByIdService {
  async execute({ workOrderId }: GetWorkOrderByIdProps) {
    // Fetches the work order along with equipment and sector details
    const workOrder = await prisma.workOrder.findUnique({
      where: { id: workOrderId },
      include: {
        equipment: true,
        setores: {
          include: {
            operator: true,
            criador: { select: { id: true, name: true, role: true } },
            tecnicoResponsavel: { select: { id: true, name: true, role: true } },
            pauses: true,
          },
        },
      },
    });

    // Throws if no work order matches the given ID
    if (!workOrder) {
      throw new Error("Ordem de Serviço não encontrada.");
    }

    return workOrder;
  }
}