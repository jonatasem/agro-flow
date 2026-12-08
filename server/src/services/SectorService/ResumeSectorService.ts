import { prisma } from "../../prisma/index.js";

// Interface for ResumeSectorService parameters
export interface ResumeSectorProps {
  sectorServiceId: string;
}

export class ResumeSectorService {
  async execute({ sectorServiceId }: ResumeSectorProps) {
    // Checks if the sector service record exists
    const sectorService = await prisma.sectorService.findUnique({
      where: { id: sectorServiceId },
    });
    if (!sectorService) {
      throw new Error("Serviço não encontrado.");
    }

    // Ensures only paused services can be resumed
    if (sectorService.status !== "PAUSADO") {
      throw new Error(
        `Este serviço não está pausado. Status atual: ${sectorService.status}`,
      );
    }

    // Finds the most recent open pause record and sets its resume timestamp
    const lastPause = await prisma.servicePause.findFirst({
      where: { sectorServiceId },
      orderBy: { pausedAt: "desc" },
    });
    if (lastPause && !lastPause.resumedAt) {
      await prisma.servicePause.update({
        where: { id: lastPause.id },
        data: { resumedAt: new Date() },
      });
    }

    // Updates service status back to EM_MANUTENCAO and returns updated relations
    return prisma.sectorService.update({
      where: { id: sectorServiceId },
      data: { status: "EM_MANUTENCAO" },
      include: {
        operator: true,
        criador: { select: { id: true, name: true, role: true } },
        tecnicoResponsavel: { select: { id: true, name: true, role: true } },
        pauses: true,
      },
    });
  }
}