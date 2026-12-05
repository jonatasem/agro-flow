import { prisma } from "../../prisma/index.js";

export class ListCollaboratorService {
  async execute(){
    // Retrieves collaborators ordered alphabetically without exposing password hashes
    return prisma.collaborator.findMany({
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
      orderBy: { name: "asc" },
    });
  }
}