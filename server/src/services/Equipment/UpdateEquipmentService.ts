import { prisma } from "../../prisma/index.js";

// Interface for equipment update parameters compatible with exactOptionalPropertyTypes
export interface UpdateEquipmentProps {
  id: string;
  name?: string | undefined;
  fleet?: string | undefined;
}

export class UpdateEquipmentService {
  async execute({ id, name, fleet }: UpdateEquipmentProps) {
    // Checks if an equipment with this ID exists
    const existing = await prisma.equipment.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new Error("Equipamento não encontrado.");
    }

    // Ensures the new fleet code is not already in use by another equipment
    if (fleet && fleet !== existing.fleet) {
      const fleetInUse = await prisma.equipment.findUnique({
        where: { fleet },
      });
      if (fleetInUse) {
        throw new Error("Esta frota já está em uso por outro equipamento.");
      }
    }

    // Builds an object containing only provided fields
    const updateData = {
      ...(name !== undefined && { name }),
      ...(fleet !== undefined && { fleet }),
    };

    // Updates and returns the equipment record
    return prisma.equipment.update({
      where: { id },
      data: updateData,
    });
  }
}