import { prisma } from "../../prisma/index.js";

// Interface for equipment deletion parameters
export interface DeleteEquipmentProps {
  id: string;
}

export class DeleteEquipmentService {
  async execute({ id }: DeleteEquipmentProps) {
    // Checks if an equipment with this ID exists
    const existing = await prisma.equipment.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new Error("Equipamento não encontrado.");
    }

    // Deletes the equipment from the database
    await prisma.equipment.delete({ where: { id } });

    return { message: "Equipamento excluído com sucesso." };
  }
}