import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import {
  PauseSectorService,
  type PauseReason,
} from "../../services/SectorService/PauseSectorService.js";
import { sendError } from "../../utils/handleControllerError.js";

// Validates the sector service ID passed in route parameters
const pauseSectorParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do serviço é obrigatório."),
});

// Validates pause payload fields using Zod
const pauseSectorBodySchema = z.object({
  reason: z.enum(["FALTA_DE_PECA", "AGUARDANDO_OUTRO_SETOR", "OUTRO_MOTIVO"], {
    message:
      "O motivo e a descrição são obrigatórios para pausar uma O.S.",
  }),
  description: z
    .string()
    .trim()
    .min(1, "O motivo e a descrição são obrigatórios para pausar uma O.S."),
});

export class PauseSectorController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Checks if the user is authenticated and has a valid technician ID
    if (!request.userId) {
      return reply
        .status(401)
        .send({ error: "Não autorizado. Técnico não identificado." });
    }

    // Validates route parameters using Zod
    const parsedParams = pauseSectorParamsSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.treeifyError(parsedParams.error),
      });
    }

    // Validates request body using Zod
    const parsedBody = pauseSectorBodySchema.safeParse(request.body);
    if (!parsedBody.success) {
      return reply.status(400).send({
        error: "O motivo e a descrição são obrigatórios para pausar uma O.S.",
        details: z.treeifyError(parsedBody.error),
      });
    }

    // Calls the service to pause the active sector maintenance
    try {
      const result = await new PauseSectorService().execute({
        sectorServiceId: parsedParams.data.id,
        pauseReason: parsedBody.data.reason as PauseReason,
        observation: parsedBody.data.description,
        tecnicoId: request.userId,
      });
      return reply.status(200).send(result);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao pausar atendimento.");
    }
  }
}