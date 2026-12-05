import type { FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { CreateCollaboratorService } from "../../services/Collaborator/CreateCollaboratorService.js";
import { sendError } from "../../utils/handleControllerError.js";
import { isManagement } from "../../config/roles.js";

// Data processing using Zod, for data received when registering an employee
const createCollaboratorSchema = z.object({
  name: z.string().trim().min(1, "O nome é obrigatório."),
  role: z.string().trim().min(1, "O cargo é obrigatório."),
  sector: z.string().trim().min(1, "O setor é obrigatório."),
  registration: z
    .string()
    .trim()
    .min(4, "A matrícula deve ter no mínimo 4 caracteres."),
  password: z.string().min(8, "A senha deve ter no mínimo 8 caracteres."),
  city: z.string().trim().min(1, "A cidade é obrigatória."),
});

export class CreateCollaboratorController {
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
          "Acesso negado. Apenas colaboradores da Gestão têm permissão para cadastrar colaboradores.",
      });
    }

    // Validates request body using Zod
    const parsed = createCollaboratorSchema.safeParse(request.body);

    // Returns validation errors when payload does not match the schema
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Dados do colaborador inválidos.",
        details: z.flattenError(parsed.error).fieldErrors,
      });
    }

    // Sends validated data to the service
    try {
      const created = await new CreateCollaboratorService().execute(parsed.data);
      return reply.status(201).send(created);
    } catch (error: unknown) {
      return sendError(reply, error, "Erro ao cadastrar colaborador.");
    }
  }
}