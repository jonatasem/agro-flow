import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { ListWorkOrderService } from "../../services/WorkOrder/ListWorkOrderService.js";
import { sendError } from "../../utils/handleControllerError.js";

// Validates optional query parameters for listing work orders
const listWorkOrderQuerySchema = z.object({
  status: z.string().trim().min(1).optional(),
});

export class ListWorkOrderController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Checks if the user is logged in
    if (!request.userRole) {
      return reply
        .status(401)
        .send({ error: "Sessão inválida ou usuário não autenticado." });
    }

    // Validates query parameters using Zod
    const parsedQuery = listWorkOrderQuerySchema.safeParse(request.query);
    if (!parsedQuery.success) {
      return reply.status(400).send({
        error: "Parâmetros de consulta inválidos.",
        details: z.treeifyError(parsedQuery.error),
      });
    }

    // Calls the service to list work orders with optional status filter
    try {
      const workOrders = await new ListWorkOrderService().execute({
        status: parsedQuery.data.status,
      });
      return reply.status(200).send(workOrders);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao listar Ordens de Serviço.");
    }
  }
}