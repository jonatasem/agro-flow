import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { GetWorkOrderByIdService } from "../../services/WorkOrder/GetWorkOrderByIdService.js";
import { sendError } from "../../utils/handleControllerError.js";

// Validates the work order ID passed in route parameters
const getWorkOrderByIdParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID da ordem é obrigatório."),
});

export class GetWorkOrderByIdController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Checks if the user is logged in
    if (!request.userRole) {
      return reply
        .status(401)
        .send({ error: "Sessão inválida ou usuário não autenticado." });
    }

    // Validates route parameters using Zod
    const parsedParams = getWorkOrderByIdParamsSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.treeifyError(parsedParams.error),
      });
    }

    // Calls the service to fetch the work order by ID
    try {
      const workOrder = await new GetWorkOrderByIdService().execute({
        workOrderId: parsedParams.data.id,
      });
      return reply.status(200).send(workOrder);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao buscar Ordem de Serviço.");
    }
  }
}