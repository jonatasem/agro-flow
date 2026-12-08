import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { DeleteSectorService } from "../../services/SectorService/DeleteSectorService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Validates the sector service ID passed in route parameters
const deleteSectorParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do setor é obrigatório."),
});

export class DeleteSectorController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Checks if the user is authenticated
    if (!request.userRole) {
      return reply
        .status(401)
        .send({ error: "Sessão inválida ou usuário não autenticado." });
    }

    // Checks if the logged-in user has management permission
    if (!isManagement(request.userRole)) {
      return reply.status(403).send({
        error:
          "Acesso negado. Apenas colaboradores da Gestão e COA têm permissão para excluir setores da ordem de serviço.",
      });
    }

    // Validates route parameters using Zod
    const parsedParams = deleteSectorParamsSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.treeifyError(parsedParams.error),
      });
    }

    // Calls the service to delete the sector or the entire work order if it is the last sector
    try {
      const result = await new DeleteSectorService().execute({
        id: parsedParams.data.id,
      });
      return reply.status(200).send(result);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao excluir setor.");
    }
  }
}