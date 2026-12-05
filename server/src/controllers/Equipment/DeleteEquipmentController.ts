import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { DeleteEquipmentService } from "../../services/Equipment/DeleteEquipmentService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Validates the equipment ID passed in the route parameters
const deleteEquipmentParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do equipamento é obrigatório."),
});

export class DeleteEquipmentController {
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
          "Acesso negado. Apenas colaboradores da Gestão e COA têm permissão para excluir equipamentos.",
      });
    }

    // Validates route params using Zod
    const parsedParams = deleteEquipmentParamsSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.treeifyError(parsedParams.error),
      });
    }

    // Calls the service to delete the equipment
    try {
      const result = await new DeleteEquipmentService().execute({
        id: parsedParams.data.id,
      });
      return reply.status(200).send(result);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao excluir equipamento.");
    }
  }
}