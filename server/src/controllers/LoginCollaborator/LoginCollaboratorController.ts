import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { LoginCollaboratorService } from "../../services/LoginCollaborator/LoginCollaboratorService.js";

// Validates login credentials sent in the request body
const loginCollaboratorSchema = z.object({
  registration: z
    .string()
    .trim()
    .min(4, "A matrícula deve ter no mínimo 4 caracteres."),
  password: z.string().min(1, "A senha é obrigatória."),
});

export class LoginCollaboratorController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Validates request body using Zod
    const parsed = loginCollaboratorSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Dados de login inválidos.",
        details: z.treeifyError(parsed.error),
      });
    }

    // Calls the service to authenticate the collaborator
    try {
      const service = new LoginCollaboratorService();
      const result = await service.execute({
        registration: parsed.data.registration,
        password: parsed.data.password,
      });
      return reply.status(200).send(result);
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        error.message.includes("JWT_SECRET não foi definida")
      ) {
        return reply.status(500).send({ error: error.message });
      }

      const message =
        error instanceof Error ? error.message : "Erro ao autenticar.";
      return reply.status(401).send({ error: message });
    }
  }
}