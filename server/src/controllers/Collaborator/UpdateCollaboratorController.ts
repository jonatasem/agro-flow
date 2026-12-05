import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { UpdateCollaboratorService } from "../../services/Collaborator/UpdateCollaboratorService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Validates the collaborator ID passed in the route parameters
const updateCollaboratorParamsSchema = z.object({
  id: z.string().trim().min(1, "O ID do colaborador é obrigatório."),
});

// Validates optional collaborator fields for partial updates
const updateCollaboratorSchema = z
  .object({
    name: z.string().trim().min(1, "O nome não pode ser vazio.").optional(),
    role: z.string().trim().min(1, "O cargo não pode ser vazio.").optional(),
    sector: z.string().trim().min(1, "O setor não pode ser vazio.").optional(),
    registration: z
      .string()
      .trim()
      .min(4, "A matrícula deve ter no mínimo 4 caracteres.")
      .optional(),
    city: z.string().trim().min(1, "A cidade não pode ser vazia.").optional(),
    status: z.boolean().optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: "Informe ao menos um campo para atualização.",
  });

export class UpdateCollaboratorController {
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
          "Acesso negado. Apenas colaboradores da Gestão têm permissão para atualizar colaboradores.",
      });
    }

    // Validates route params using Zod
    const parsedParams = updateCollaboratorParamsSchema.safeParse(request.params);
    if (!parsedParams.success) {
      return reply.status(400).send({
        error: "Parâmetros da requisição inválidos.",
        details: z.flattenError(parsedParams.error).fieldErrors,
      });
    }

    // Validates request body using Zod
    const parsed = updateCollaboratorSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Dados de atualização inválidos.",
        details: z.flattenError(parsed.error).fieldErrors,
      });
    }

    // Calls the service to update the collaborator
    try {
      const updated = await new UpdateCollaboratorService().execute({
        id: parsedParams.data.id,
        ...parsed.data,
      });
      return reply.status(200).send(updated);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao atualizar colaborador.");
    }
  }
}