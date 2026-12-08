import { prisma } from "../../prisma/index.js";

// Interface for FinishSectorServiceService parameters
export interface FinishSectorServiceProps {
  sectorServiceId: string;
  solucaoTecnico: string;
  tipoCausa?: string | undefined;
  tecnicoId: string;
}

export class FinishSectorServiceService {
  async execute({
    sectorServiceId,
    solucaoTecnico,
    tipoCausa,
    tecnicoId,
  }: FinishSectorServiceProps) {
    // Fetches the sector service along with its pause records
    const sectorService = await prisma.sectorService.findUnique({
      where: { id: sectorServiceId },
      include: { pauses: true },
    });
    if (!sectorService) {
      throw new Error("Serviço não encontrado.");
    }

    // Ensures only services currently in maintenance can be finished
    if (sectorService.status !== "EM_MANUTENCAO") {
      throw new Error("Este serviço não está em manutenção.");
    }

    // Ensures only the technician who started the service can finish it
    if (sectorService.tecnicoResponsavelId !== tecnicoId) {
      throw new Error(
        "Apenas o técnico que iniciou a manutenção pode finalizá-la.",
      );
    }

    // Ensures maintenance start timestamp is present to calculate duration
    const dataInicio = sectorService.dataInicioManutencao;
    if (!dataInicio) {
      throw new Error("Dados do início da manutenção ausentes.");
    }

    const dataFim = new Date();
    let totalPauseMs = 0;

    // Sums total pause time across all recorded pauses
    for (const pause of sectorService.pauses ?? []) {
      const start = new Date(pause.pausedAt).getTime();
      const end = pause.resumedAt
        ? new Date(pause.resumedAt).getTime()
        : dataFim.getTime();
      totalPauseMs += Math.max(0, end - start);
    }

    // Calculates net maintenance time in minutes excluding pause intervals
    const diffMs = dataFim.getTime() - dataInicio.getTime() - totalPauseMs;
    const tempoManutencaoEmMinutos = Math.max(1, Math.round(diffMs / 60000));

    // Updates the sector service with solution details and calculated duration
    const updatedService = await prisma.sectorService.update({
      where: { id: sectorServiceId },
      data: {
        status: "FINALIZADO",
        solucaoTecnico,
        ...(tipoCausa !== undefined && { tipoCausa }),
        dataFimManutencao: dataFim,
        tempoManutencao: tempoManutencaoEmMinutos,
      },
      include: {
        operator: true,
        criador: { select: { id: true, name: true, role: true } },
        tecnicoResponsavel: { select: { id: true, name: true, role: true } },
        pauses: true,
      },
    });

    // Checks whether all sectors in the parent work order are finished
    const totalSectors = await prisma.sectorService.count({
      where: { workOrderId: sectorService.workOrderId },
    });
    const finishedSectors = await prisma.sectorService.count({
      where: {
        workOrderId: sectorService.workOrderId,
        status: "FINALIZADO",
      },
    });

    // Marks the parent work order as FINALIZADA when every sector is finished
    if (totalSectors > 0 && totalSectors === finishedSectors) {
      await prisma.workOrder.update({
        where: { id: sectorService.workOrderId },
        data: { status: "FINALIZADA" },
      });
    }

    return updatedService;
  }
}