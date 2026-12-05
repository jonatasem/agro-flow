import { prisma } from "../../prisma/index.js";

export class ListOperatorService {
  async execute() {
    // Retrieves all operators ordered by name ascending
    return prisma.operator.findMany({
      orderBy: { name: "asc" },
    });
  }
}