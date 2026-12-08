import "fastify";

// Extends Fastify request types with authenticated user context
declare module "fastify" {
  interface FastifyRequest {
    userId?: string | undefined;
    userRole?: string | undefined;
    user?:
      | {
          id: string;
          name: string;
          role: string;
          sector: string;
        }
      | undefined;
  }
}