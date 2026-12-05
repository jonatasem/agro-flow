import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { DeleteCollaboratorService } from "../../services/Collaborator/DeleteCollaboratorService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Validates the collaborator ID passed in the route parameters
const deleteCollaboratorParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do colaborador é obrigatório."),
});

export class DeleteCollaboratorController {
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
          "Acesso negado. Apenas colaboradores da Gestão e COA têm permissão para excluir colaboradores.",
      });
    }

    // Validates route params using Zod
    const parsedParams = deleteCollaboratorParamsSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.flattenError(parsedParams.error).fieldErrors,
      });
    }

    // Calls the service to delete the collaborator
    try {
      const result = await new DeleteCollaboratorService().execute({
        id: parsedParams.data.id,
      });
      return reply.status(200).send(result);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao excluir colaborador.");
    }
  }
}