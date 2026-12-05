import { prisma } from "../../prisma/index.js";

// Interface for collaborator registration lookup parameters
export interface CheckRegistrationProps {
  registration: string;
}

export class CheckRegistrationService {
  async execute({ registration }: CheckRegistrationProps) {
    // Fetches only name and active status for the given registration
    const collaborator = await prisma.collaborator.findUnique({
      where: { registration },
      select: {
        name: true,
        status: true,
      },
    });

    if (!collaborator) {
      throw new Error("Matrícula não encontrada.");
    }

    if (!collaborator.status) {
      throw new Error("Este cadastro está inativo. Contate o administrador.");
    }

    return { name: collaborator.name };
  }
}