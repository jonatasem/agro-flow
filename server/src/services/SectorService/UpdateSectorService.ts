import { prisma } from "../../prisma/index.js";

// Interface for UpdateSectorService parameters
export interface UpdateSectorProps {
  id: string;
  setor?: string | undefined;
  qruDescricao?: string | undefined;
  qth?: string | undefined;
  city?: string | undefined;
  solucaoTecnico?: string | undefined;
  tipoCausa?: string | undefined;
  status?: string | undefined;
  tecnicoResponsavelId?: string | undefined;
  operatorId?: string | undefined;
}

export class UpdateSectorService {
  async execute(data: UpdateSectorProps) {
    // Checks if the target sector service exists
    const existing = await prisma.sectorService.findUnique({
      where: { id: data.id },
    });
    if (!existing) {
      throw new Error("Setor da ordem de serviço não encontrado.");
    }

    // Resolves operator by ID or registration when provided
    let resolvedOperatorId: string | undefined;
    if (data.operatorId) {
      const operator =
        (await prisma.operator.findUnique({
          where: { id: data.operatorId },
        })) ??
        (await prisma.operator.findUnique({
          where: { registration: data.operatorId },
        }));

      if (!operator) {
        throw new Error("Operador não encontrado com este ID.");
      }

      resolvedOperatorId = operator.id;
    }

    // Builds update payload only with defined fields
    const updateData = {
      ...(data.setor !== undefined && { setor: data.setor }),
      ...(data.qruDescricao !== undefined && { qruDescricao: data.qruDescricao }),
      ...(data.qth !== undefined && { qth: data.qth }),
      ...(data.city !== undefined && { city: data.city }),
      ...(data.solucaoTecnico !== undefined && {
        solucaoTecnico: data.solucaoTecnico,
      }),
      ...(data.tipoCausa !== undefined && { tipoCausa: data.tipoCausa }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.tecnicoResponsavelId !== undefined && {
        tecnicoResponsavelId: data.tecnicoResponsavelId,
      }),
      ...(resolvedOperatorId !== undefined && {
        operatorId: resolvedOperatorId,
      }),
    };

    // Updates the sector service record and returns related entities
    return prisma.sectorService.update({
      where: { id: data.id },
      data: updateData,
      include: {
        operator: true,
        criador: { select: { id: true, name: true, role: true } },
        tecnicoResponsavel: { select: { id: true, name: true, role: true } },
      },
    });
  }
}