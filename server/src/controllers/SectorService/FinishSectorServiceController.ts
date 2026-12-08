import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { FinishSectorServiceService } from "../../services/SectorService/FinishSectorServiceService.js";
import { sendError } from "../../utils/handleControllerError.js";

// Validates the sector service ID passed in route parameters
const finishSectorServiceParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do serviço é obrigatório."),
});

// Validates payload fields required to finish a sector maintenance service
const finishSectorServiceBodySchema = z.object({
  solucaoTecnico: z
    .string()
    .trim()
    .min(1, "A solução do técnico é obrigatória para finalizar."),
  tipoCausa: z
    .string()
    .trim()
    .min(1)
    .optional()
    .transform((value) => value || undefined),
});

export class FinishSectorServiceController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Checks if the user is authenticated and has a valid technician ID
    if (!request.userId) {
      return reply
        .status(401)
        .send({ error: "Não autorizado. Técnico não identificado." });
    }

    // Validates route parameters using Zod
    const parsedParams = finishSectorServiceParamsSchema.safeParse(
      request.params,
    );
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.treeifyError(parsedParams.error),
      });
    }

    // Validates request body using Zod
    const parsedBody = finishSectorServiceBodySchema.safeParse(request.body);
    if (!parsedBody.success) {
      return reply.status(400).send({
        error: "A solução do técnico é obrigatória para finalizar.",
        details: z.treeifyError(parsedBody.error),
      });
    }

    // Calls the service to finish the active sector maintenance
    try {
      const result = await new FinishSectorServiceService().execute({
        sectorServiceId: parsedParams.data.id,
        solucaoTecnico: parsedBody.data.solucaoTecnico,
        tipoCausa: parsedBody.data.tipoCausa,
        tecnicoId: request.userId,
      });
      return reply.status(200).send(result);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao finalizar atendimento.");
    }
  }
}