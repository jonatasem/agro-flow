import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { CreateEquipmentService } from "../../services/Equipment/CreateEquipmentService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Validates equipment payload fields using Zod
const createEquipmentSchema = z.object({
  name: z.string().trim().min(1, "O nome é obrigatório."),
  fleet: z.string().trim().min(1, "A frota é obrigatória."),
});

export class CreateEquipmentController {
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
          "Acesso negado. Apenas colaboradores da Gestão e COA têm permissão para cadastrar equipamentos.",
      });
    }

    // Validates request body using Zod
    const parsed = createEquipmentSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Dados do equipamento inválidos.",
        details: z.treeifyError(parsed.error),
      });
    }

    // Calls the service to create the equipment
    try {
      const created = await new CreateEquipmentService().execute(parsed.data);
      return reply.status(201).send(created);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao cadastrar equipamento.");
    }
  }
}