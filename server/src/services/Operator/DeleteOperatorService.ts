import { prisma } from "../../prisma/index.js";

// Interface for operator deletion parameters
export interface DeleteOperatorProps {
  id: string;
}

export class DeleteOperatorService {
  async execute({ id }: DeleteOperatorProps) {
    // Checks if an operator with this ID exists
    const existing = await prisma.operator.findUnique({ where: { id } });
    if (!existing) {
      throw new Error("Operador não encontrado.");
    }

    // Deletes the operator from the database
    await prisma.operator.delete({ where: { id } });

    return { message: "Operador excluído com sucesso." };
  }
}