import type { FastifyReply } from "fastify";

// Maps service errors to consistent HTTP status codes
export function sendError(
  reply: FastifyReply,
  error: unknown,
  fallbackMessage = "Erro interno no servidor.",
) {
  // Returns a generic 500 error when the thrown value is not an Error instance
  if (!(error instanceof Error)) {
    return reply.status(500).send({ error: fallbackMessage });
  }

  const message = error.message;

  // Returns 403 for permission and access errors
  if (message.includes("Acesso negado")) {
    return reply.status(403).send({ error: message });
  }

  // Returns 404 when a requested resource is not found
  if (message.toLowerCase().includes("não encontrado")) {
    return reply.status(404).send({ error: message });
  }

  // Defaults other domain errors to 400
  return reply.status(400).send({ error: message });
}