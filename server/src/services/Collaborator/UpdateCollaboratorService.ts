import { prisma } from "../../prisma/index.js";

// Interface for collaborator update parameters compatible with exactOptionalPropertyTypes
export interface UpdateCollaboratorProps {
  id: string;
  name?: string | undefined;
  role?: string | undefined;
  sector?: string | undefined;
  registration?: string | undefined;
  city?: string | undefined;
  status?: boolean | undefined;
  userRole?: string | undefined;
}

export class UpdateCollaboratorService {
  async execute({
    id,
    name,
    role,
    sector,
    registration,
    city,
    status,
  }: UpdateCollaboratorProps) {
    // Checks if a collaborator with this ID exists
    const existing = await prisma.collaborator.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new Error("Colaborador não encontrado.");
    }

    // Ensures the new registration number is not already used by another collaborator
    if (registration && registration !== existing.registration) {
      const registrationExists = await prisma.collaborator.findUnique({
        where: { registration },
      });
      if (registrationExists) {
        throw new Error("Esta matrícula já está em uso por outro colaborador.");
      }
    }

    // Builds an object containing only provided fields
    const updateData = {
      ...(name !== undefined && { name }),
      ...(role !== undefined && { role }),
      ...(sector !== undefined && { sector }),
      ...(registration !== undefined && { registration }),
      ...(city !== undefined && { city }),
      ...(status !== undefined && { status }),
    };

    // Updates the collaborator and returns safe public fields
    return prisma.collaborator.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        role: true,
        sector: true,
        registration: true,
        city: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}