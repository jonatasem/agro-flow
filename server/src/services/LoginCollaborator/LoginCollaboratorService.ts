import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../prisma/index.js";

// Interface for collaborator login parameters
export interface LoginCollaboratorProps {
  registration: string;
  password: string;
}

export class LoginCollaboratorService {
  async execute({ registration, password }: LoginCollaboratorProps) {
    // Finds collaborator by unique registration number
    const collaborator = await prisma.collaborator.findUnique({
      where: { registration },
    });

    if (!collaborator) {
      throw new Error("Matrícula não autorizada.");
    }

    if (!collaborator.status) {
      throw new Error("Este colaborador está desativado no sistema.");
    }

    // Validates password against stored hash
    const passwordMatch = await bcrypt.compare(password, collaborator.password);
    if (!passwordMatch) {
      throw new Error("Senha incorreta.");
    }

    // Ensures JWT signing secret is configured
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("A variável de ambiente JWT_SECRET não foi definida.");
    }

    // Signs JWT token with collaborator metadata and 8-hour expiration
    const token = jwt.sign(
      {
        name: collaborator.name,
        role: collaborator.role,
        sector: collaborator.sector,
      },
      secret,
      {
        subject: collaborator.id,
        expiresIn: "8h",
      },
    );

    return {
      id: collaborator.id,
      name: collaborator.name,
      role: collaborator.role,
      sector: collaborator.sector,
      city: collaborator.city,
      token,
    };
  }
}