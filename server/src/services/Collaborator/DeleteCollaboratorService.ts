import { prisma } from "../../prisma/index.js";

// Interface for the collaborator ID to be deleted
export interface DeleteCollaboratorProps {
  id: string;
}

export class DeleteCollaboratorService {
  async execute({ id }: DeleteCollaboratorProps) {
    // Checks if a collaborator with this ID exists
    const existing = await prisma.collaborator.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new Error("Colaborador não encontrado.");
    }

    // Deletes the collaborator from the database
    await prisma.collaborator.delete({ where: { id } });

    return { message: "Colaborador excluído com sucesso." };
  }
}