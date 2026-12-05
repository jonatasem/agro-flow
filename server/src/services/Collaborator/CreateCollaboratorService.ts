import { hash } from "bcryptjs";
import { prisma } from "../../prisma/index.js";

// Interface for the collaborator data to be registered
export interface CreateCollaboratorProps {
  name: string;
  role: string;
  sector: string;
  registration: string;
  password: string;
  city: string;
}

export class CreateCollaboratorService {
  async execute({
    name,
    role,
    sector,
    registration,
    password,
    city,
  }: CreateCollaboratorProps) {
    // Check if the registration number already exists globally in the database
    const exists = await prisma.collaborator.findUnique({
      where: { registration },
    });

    if (exists) {
      throw new Error("Esta matrícula já está cadastrada no sistema.");
    }

    // Takes the password in plain text, applies a cryptographic hash algorithm with a salt, and generates a string
    const hashedPassword = await hash(password, 10);

    const collaborator = await prisma.collaborator.create({
      data: {
        name,
        role,
        sector,
        registration,
        password: hashedPassword,
        city,
        status: true,
      },
      // Format of the employee's registered data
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

    return collaborator;
  }
}