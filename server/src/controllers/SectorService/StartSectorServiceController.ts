import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { StartSectorServiceService } from "../../services/SectorService/StartSectorServiceService.js";
import { sendError } from "../../utils/handleControllerError.js";

// Validates the sector service ID passed in route parameters
const startSectorServiceParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do serviço é obrigatório."),
});

export class StartSectorServiceController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Checks if the user is authenticated and has a valid user ID
    if (!request.userId) {
      return reply
        .status(401)
        .send({ error: "Não autorizado. Técnico não identificado." });
    }

    // Validates route parameters using Zod
    const parsedParams = startSectorServiceParamsSchema.safeParse(
      request.params,
    );
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.treeifyError(parsedParams.error),
      });
    }

    // Calls the service to start maintenance on the sector service
    try {
      const result = await new StartSectorServiceService().execute({
        sectorServiceId: parsedParams.data.id,
        tecnicoId: request.userId,
      });
      return reply.status(200).send(result);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao iniciar manutenção.");
    }
  }
}