import { prisma } from "../../prisma/index.js";

// Interface for DeleteSectorService parameters
export interface DeleteSectorProps {
  id: string;
}

export class DeleteSectorService {
  async execute({ id }: DeleteSectorProps) {
    // Checks if the target sector service exists and gets its parent work order ID
    const sector = await prisma.sectorService.findUnique({
      where: { id },
      select: { id: true, workOrderId: true },
    });
    if (!sector) {
      throw new Error("Setor da ordem de serviço não encontrado.");
    }

    // Counts total sectors in the parent work order
    const totalSectors = await prisma.sectorService.count({
      where: { workOrderId: sector.workOrderId },
    });

    // Deletes the entire work order when this is its only sector
    if (totalSectors <= 1) {
      await prisma.workOrder.delete({ where: { id: sector.workOrderId } });
      return {
        message: "Ordem de serviço e seu único setor excluídos com sucesso.",
        deletedWorkOrder: true,
      };
    }

    // Deletes only the target sector when other sectors remain in the work order
    const deletedSector = await prisma.sectorService.delete({
      where: { id },
    });

    return {
      message: "Setor excluído com sucesso.",
      deletedWorkOrder: false,
      sector: deletedSector,
    };
  }
}