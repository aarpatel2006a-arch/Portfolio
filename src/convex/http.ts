import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { handleContact } from "./contact";
import { healthCheck } from "./health";

const http = httpRouter();

auth.addHttpRoutes(http);

// Public contact endpoint (equivalent of POST /api/contact).
// Handles CORS preflight itself — see handleContact in ./contact.
http.route({
  path: "/contact",
  method: "POST",
  handler: handleContact,
});
http.route({
  path: "/contact",
  method: "OPTIONS",
  handler: handleContact,
});

// Health check (GET /api/health equivalent)
http.route({
  path: "/health",
  method: "GET",
  handler: healthCheck,
});

export default http;
