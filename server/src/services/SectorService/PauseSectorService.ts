import { prisma } from "../../prisma/index.js";

// Supported reasons for pausing a sector maintenance service
export type PauseReason =
  | "FALTA_DE_PECA"
  | "AGUARDANDO_OUTRO_SETOR"
  | "OUTRO_MOTIVO";

// Interface for PauseSectorService parameters
export interface PauseSectorProps {
  sectorServiceId: string;
  pauseReason: PauseReason;
  observation: string;
  tecnicoId: string;
}

export class PauseSectorService {
  async execute({
    sectorServiceId,
    pauseReason,
    observation,
    tecnicoId,
  }: PauseSectorProps) {
    // Checks if the sector service record exists
    const sectorService = await prisma.sectorService.findUnique({
      where: { id: sectorServiceId },
    });
    if (!sectorService) {
      throw new Error("Atendimento do setor não encontrado.");
    }

    // Ensures only the technician responsible for the active service can pause it
    if (sectorService.tecnicoResponsavelId !== tecnicoId) {
      throw new Error(
        "Apenas o técnico que iniciou a manutenção pode pausá-la.",
      );
    }

    // Ensures only services currently in maintenance can be paused
    if (sectorService.status !== "EM_MANUTENCAO") {
      throw new Error("Apenas atendimentos em manutenção podem ser pausados.");
    }

    // Updates service status and creates the pause log atomically
    const [updatedService] = await prisma.$transaction([
      prisma.sectorService.update({
        where: { id: sectorServiceId },
        data: {
          status: "PAUSADO",
          motivoPausa: observation,
        },
        include: {
          operator: true,
          criador: { select: { id: true, name: true, role: true } },
          tecnicoResponsavel: { select: { id: true, name: true, role: true } },
          pauses: true,
        },
      }),
      prisma.servicePause.create({
        data: {
          sectorServiceId,
          reason: pauseReason,
          description: observation,
          pausedAt: new Date(),
        },
      }),
    ]);

    return updatedService;
  }
}