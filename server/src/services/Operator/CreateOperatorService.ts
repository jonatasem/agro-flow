import { prisma } from "../../prisma/index.js";

// Interface for operator creation parameters
export interface CreateOperatorProps {
  name: string;
  registration: string;
  city: string;
}

export class CreateOperatorService {
  async execute({ name, registration, city }: CreateOperatorProps) {
    // Checks if an operator with this registration number already exists
    const exists = await prisma.operator.findUnique({
      where: { registration },
    });
    if (exists) {
      throw new Error("Já existe um operador cadastrado com essa matrícula.");
    }

    // Creates and returns the new operator record
    return prisma.operator.create({
      data: { name, registration, city },
    });
  }
}