import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { UpdateOperatorService } from "../../services/Operator/UpdateOperatorService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Validates the operator ID passed in the route parameters
const updateOperatorParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do operador é obrigatório."),
});

// Validates optional operator fields for partial updates
const updateOperatorSchema = z
  .object({
    name: z.string().trim().min(1, "O nome não pode ser vazio.").optional(),
    registration: z
      .string()
      .trim()
      .min(4, "A matrícula deve ter no mínimo 4 caracteres.")
      .optional(),
    city: z.string().trim().min(1, "A cidade não pode ser vazia.").optional(),
    status: z.boolean().optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "Informe ao menos um campo para atualização.",
  });

export class UpdateOperatorController {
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
          "Acesso negado. Apenas colaboradores da Gestão e COA têm permissão para atualizar operadores.",
      });
    }

    // Validates route params using Zod
    const parsedParams = updateOperatorParamsSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.treeifyError(parsedParams.error),
      });
    }

    // Validates request body using Zod
    const parsed = updateOperatorSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Dados de atualização inválidos.",
        details: z.treeifyError(parsed.error),
      });
    }

    // Calls the service to update the operator
    try {
      const updated = await new UpdateOperatorService().execute({
        id: parsedParams.data.id,
        ...parsed.data,
      });
      return reply.status(200).send(updated);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao atualizar operador.");
    }
  }
}