import { fastify } from "fastify";
import { fastifyConnectPlugin } from "@connectrpc/connect-fastify";
import cors from "@fastify/cors";
import routes from "./connect";


const { initializeBrowser, closeBrowser } = require("./playwright/price-scaper");

/**
 * Main function to initialize the browser and start the Fastify server.
 */
async function startServer() {

  // initialize the Playwright browser once on server startup.
  await initializeBrowser();
  const server = fastify();

  // enable CORS for requests from the frontend
  await server.register(cors, {
    origin: "http://localhost:3000", // Allow requests from your Next.js app
  });

  // register the ConnectRPC plugin with the defined routes
  await server.register(fastifyConnectPlugin, {
    routes,
  });
  // define a simple root route for health checks or basic info
  server.get("/", (_, reply) => {
    reply.type("text/plain");
    reply.send("Hello World!");
  });

  await server.listen({ host: "localhost", port: 8090 });
  console.log("server is listening at", server.addresses());
}

/**
 * Handles graceful shutdown of the application.
 */
async function gracefulShutdown() {
  console.log("\nShutting down gracefully...");

  // ensure the Playwright browser is closed when the server stops.
  await closeBrowser();
  process.exit(0);
}
// run the server and handle any errors during startup.
startServer().catch(async (err) => {
  console.error("Server failed to start:", err);

  // also close the browser if server startup fails.
  await closeBrowser();
  process.exit(1);
});
