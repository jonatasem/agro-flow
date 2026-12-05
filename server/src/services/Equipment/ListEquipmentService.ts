import { prisma } from "../../prisma/index.js";

export class ListEquipmentService {
  async execute() {
    // Retrieves all equipment ordered by fleet code ascending
    return prisma.equipment.findMany({
      orderBy: { fleet: "asc" },
    });
  }
}