import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { DeleteOperatorService } from "../../services/Operator/DeleteOperatorService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Validates the operator ID passed in the route parameters
const deleteOperatorParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do operador é obrigatório."),
});

export class DeleteOperatorController {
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
          "Acesso negado. Apenas colaboradores da Gestão e COA têm permissão para excluir operadores.",
      });
    }

    // Validates route params using Zod
    const parsedParams = deleteOperatorParamsSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.treeifyError(parsedParams.error),
      });
    }

    // Calls the service to delete the operator
    try {
      const result = await new DeleteOperatorService().execute({
        id: parsedParams.data.id,
      });
      return reply.status(200).send(result);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao excluir operador.");
    }
  }
}