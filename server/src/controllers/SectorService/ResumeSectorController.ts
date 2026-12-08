import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { ResumeSectorService } from "../../services/SectorService/ResumeSectorService.js";
import { sendError } from "../../utils/handleControllerError.js";

// Validates the sector service ID passed in route parameters
const resumeSectorParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do serviço é obrigatório."),
});

export class ResumeSectorController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Checks if the user is authenticated and has a valid technician ID
    if (!request.userId) {
      return reply
        .status(401)
        .send({ error: "Não autorizado. Técnico não identificado." });
    }

    // Validates route parameters using Zod
    const parsedParams = resumeSectorParamsSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.treeifyError(parsedParams.error),
      });
    }

    // Calls the service to resume the paused sector maintenance
    try {
      const result = await new ResumeSectorService().execute({
        sectorServiceId: parsedParams.data.id,
      });
      return reply.status(200).send(result);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao retomar atendimento.");
    }
  }
}