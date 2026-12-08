import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { UpdateSectorService } from "../../services/SectorService/UpdateSectorService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Validates the sector service ID passed in route parameters
const updateSectorParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do setor da ordem de serviço é obrigatório."),
});

// Validates optional fields in the update sector payload using Zod
const updateSectorBodySchema = z.object({
  setor: z.string().trim().min(1).optional(),
  qruDescricao: z.string().trim().min(1).optional(),
  qth: z.string().trim().min(1).optional(),
  city: z.string().trim().min(1).optional(),
  solucaoTecnico: z.string().trim().optional(),
  tipoCausa: z.string().trim().min(1).optional(),
  status: z.string().trim().min(1).optional(),
  tecnicoResponsavelId: z.string().trim().min(1).optional(),
  operatorId: z.string().trim().min(1).optional(),
});

export class UpdateSectorController {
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
          "Acesso negado. Apenas colaboradores da Gestão e COA têm permissão para atualizar setores.",
      });
    }

    // Validates route parameters using Zod
    const parsedParams = updateSectorParamsSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.treeifyError(parsedParams.error),
      });
    }

    // Validates request body using Zod
    const parsedBody = updateSectorBodySchema.safeParse(request.body);
    if (!parsedBody.success) {
      return reply.status(400).send({
        error: "Dados de atualização do setor inválidos.",
        details: z.treeifyError(parsedBody.error),
      });
    }

    // Calls the service to update the sector service record
    try {
      const updated = await new UpdateSectorService().execute({
        id: parsedParams.data.id,
        ...parsedBody.data,
      });
      return reply.status(200).send(updated);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao atualizar setor.");
    }
  }
}