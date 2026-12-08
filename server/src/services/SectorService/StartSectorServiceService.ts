import { prisma } from "../../prisma/index.js";

// Interface for StartSectorServiceService parameters
export interface StartSectorServiceProps {
  sectorServiceId: string;
  tecnicoId: string;
}

export class StartSectorServiceService {
  async execute({ sectorServiceId, tecnicoId }: StartSectorServiceProps) {
    // Checks if the sector service record exists
    const sectorService = await prisma.sectorService.findUnique({
      where: { id: sectorServiceId },
    });
    if (!sectorService) {
      throw new Error("Serviço não encontrado.");
    }

    // Ensures maintenance can only start from AGUARDANDO_MANUTENCAO status
    if (sectorService.status !== "AGUARDANDO_MANUTENCAO") {
      throw new Error(
        `Este serviço não pode ser iniciado pois seu status atual é: ${sectorService.status}`,
      );
    }

    // Updates status, assigned technician, and maintenance start timestamp
    return prisma.sectorService.update({
      where: { id: sectorServiceId },
      data: {
        status: "EM_MANUTENCAO",
        tecnicoResponsavelId: tecnicoId,
        dataInicioManutencao: new Date(),
      },
      include: {
        workOrder: true,
        operator: true,
        criador: { select: { id: true, name: true, role: true } },
        tecnicoResponsavel: { select: { id: true, name: true, role: true } },
      },
    });
  }
}