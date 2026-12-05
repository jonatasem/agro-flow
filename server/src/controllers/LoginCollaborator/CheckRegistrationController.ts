import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { CheckRegistrationService } from "../../services/LoginCollaborator/CheckRegistrationService.js";
import { sendError } from "../../utils/handleControllerError.js";

// Validates the registration number sent in the check request body
const checkRegistrationSchema = z.object({
  registration: z
    .string()
    .trim()
    .min(4, "A matrícula deve ter no mínimo 4 caracteres."),
});

export class CheckRegistrationController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Validates request body using Zod
    const parsed = checkRegistrationSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Dados de matrícula inválidos.",
        details: z.treeifyError(parsed.error),
      });
    }

    // Calls the service to verify collaborator registration
    try {
      const service = new CheckRegistrationService();
      const result = await service.execute({
        registration: parsed.data.registration,
      });
      return reply.status(200).send(result);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao verificar matrícula.");
    }
  }
}