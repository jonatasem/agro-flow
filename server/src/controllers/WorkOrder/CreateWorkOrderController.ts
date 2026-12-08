import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { CreateWorkOrderService } from "../../services/WorkOrder/CreateWorkOrderService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Validates each sector item inside the work order payload
const sectorPayloadSchema = z.object({
  setor: z.string().trim().min(1, "Todos os campos são obrigatórios."),
  qth: z.string().trim().min(1, "Todos os campos são obrigatórios."),
  city: z.string().trim().min(1, "Todos os campos são obrigatórios."),
  operatorId: z
    .string()
    .trim()
    .min(1)
    .optional()
    .transform((value) => value || undefined),
  qruDescricao: z.string().trim().min(1, "Todos os campos são obrigatórios."),
});

// Validates request body required to create or append to a work order
const createWorkOrderBodySchema = z.object({
  equipmentId: z.string().trim().min(1, "Todos os campos são obrigatórios."),
  setores: z
    .array(sectorPayloadSchema)
    .min(1, "Todos os campos são obrigatórios."),
});

export class CreateWorkOrderController {
  async handle(request: FastifyRequest, reply: FastifyReply) {
    // Checks if the user is authenticated and has a valid user ID
    if (!request.userRole || !request.userId) {
      return reply
        .status(401)
        .send({ error: "Sessão inválida ou usuário não autenticado." });
    }

    // Checks if the logged-in user belongs to management or COA
    if (!isManagement(request.userRole)) {
      return reply.status(403).send({
        error:
          "Acesso negado. Apenas colaboradores da Gestão e COA têm permissão para abrir ordens de serviço.",
      });
    }

    // Validates request body using Zod
    const parsedBody = createWorkOrderBodySchema.safeParse(request.body);
    if (!parsedBody.success) {
      return reply.status(400).send({
        error: "Todos os campos são obrigatórios.",
        details: z.treeifyError(parsedBody.error),
      });
    }

    // Calls the service to create a new work order or append sectors to an open one
    try {
      const result = await new CreateWorkOrderService().execute({
        equipmentId: parsedBody.data.equipmentId,
        setores: parsedBody.data.setores,
        criadoPor: request.userId,
      });

      return reply.status(201).send(result);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao criar Ordem de Serviço.");
    }
  }
}