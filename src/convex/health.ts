import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

/**
 * GET /health — lightweight health check.
 * Verifies database connectivity with a trivial query. Deliberately returns
 * only safe, non-sensitive fields; detailed diagnostics stay server-side.
 */
export const healthCheck = httpAction(async (ctx) => {
  try {
    // exercise the database with a no-op indexed query
    await ctx.runQuery(api.contact.hasRecentSubmission, {
      email: "__health_check__",
      since: 0,
    });
    return new Response(
      JSON.stringify({
        status: "ok",
        timestamp: Date.now(),
        environment:
          process.env.NODE_ENV === "development" ? "development" : "production",
        database: "ok",
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  } catch (error) {
    console.error("[health] database check failed:", error);
    return new Response(
      JSON.stringify({ status: "degraded", timestamp: Date.now(), database: "error" }),
      {
        status: 503,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  }
});
