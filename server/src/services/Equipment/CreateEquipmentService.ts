import { prisma } from "../../prisma/index.js";

// Interface for equipment creation parameters
export interface CreateEquipmentProps {
  name: string;
  fleet: string;
}

export class CreateEquipmentService {
  async execute({ name, fleet }: CreateEquipmentProps) {
    // Checks if an equipment with this fleet code already exists
    const fleetExists = await prisma.equipment.findUnique({
      where: { fleet },
    });
    if (fleetExists) {
      throw new Error("Já existe um equipamento cadastrado com essa frota.");
    }

    // Creates and returns the new equipment record
    return prisma.equipment.create({
      data: { name, fleet },
    });
  }
}