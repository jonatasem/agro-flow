import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { CreateOperatorService } from "../../services/Operator/CreateOperatorService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Validates operator payload fields using Zod
const createOperatorSchema = z.object({
  name: z.string().trim().min(1, "O nome é obrigatório."),
  registration: z
    .string()
    .trim()
    .min(4, "A matrícula deve ter no mínimo 4 caracteres."),
  city: z.string().trim().min(1, "A cidade é obrigatória."),
});

export class CreateOperatorController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Checks if the user is logged in
    if (!request.userRole) {
      return reply
        .status(401)
        .send({ error: "Sessão inválida ou usuário não autenticado." });
    }

    // Checks if the logged-in user has management permission
    if (!isManagement(request.userRole)) {
      return reply.status(403).send({
        error:
          "Acesso negado. Apenas colaboradores da Gestão e COA têm permissão para cadastrar operadores.",
      });
    }

    // Validates request body using Zod
    const parsed = createOperatorSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Dados do operador inválidos.",
        details: z.treeifyError(parsed.error),
      });
    }

    // Calls the service to create the operator
    try {
      const created = await new CreateOperatorService().execute(parsed.data);
      return reply.status(201).send(created);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao cadastrar operador.");
    }
  }
}