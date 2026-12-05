import { prisma } from "../../prisma/index.js";

// Interface for operator update parameters compatible with exactOptionalPropertyTypes
export interface UpdateOperatorProps {
  id: string;
  name?: string | undefined;
  registration?: string | undefined;
  city?: string | undefined;
  status?: boolean | undefined;
}

export class UpdateOperatorService {
  async execute({
    id,
    name,
    registration,
    city,
    status,
  }: UpdateOperatorProps) {
    // Checks if an operator with this ID exists
    const existing = await prisma.operator.findUnique({ where: { id } });
    if (!existing) {
      throw new Error("Operador não encontrado.");
    }

    // Ensures the new registration number is not already used by another operator
    if (registration && registration !== existing.registration) {
      const inUse = await prisma.operator.findUnique({
        where: { registration },
      });
      if (inUse) {
        throw new Error("Esta matrícula já está em uso por outro operador.");
      }
    }

    // Builds an object containing only provided fields
    const updateData = {
      ...(name !== undefined && { name }),
      ...(registration !== undefined && { registration }),
      ...(city !== undefined && { city }),
      ...(status !== undefined && { status }),
    };

    // Updates and returns the operator record
    return prisma.operator.update({
      where: { id },
      data: updateData,
    });
  }
}