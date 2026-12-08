import fastify from "fastify";
import cors from "@fastify/cors";
import routes from "./routes/index.js";

const app = fastify({ logger: false });

const urlProd = process.env.URL_PROD;
const portEnv = process.env.PORT;

// Ensures required environment variables are present before starting the server
if (!urlProd) {
  throw new Error("Informe a url do frontend.");
}

if (!portEnv) {
  throw new Error("Informe uma porta.");
}

const port = Number(portEnv);
if (Number.isNaN(port) || port <= 0) {
  throw new Error("Informe uma porta válida.");
}

const start = async () => {
  try {
    // Registers CORS and application routes
    await app.register(cors, {
      origin: urlProd,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    });

    await app.register(routes);

    // Starts listening on all network interfaces
    await app.listen({
      port,
      host: "0.0.0.0",
    });

    console.log(`Server is running on port ${port}`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();