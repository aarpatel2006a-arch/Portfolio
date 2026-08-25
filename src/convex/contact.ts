import { v } from "convex/values";
import { api } from "./_generated/api";
import { httpAction, mutation, query } from "./_generated/server";
import { validateContactInput } from "../lib/validation";
import { getAuthUserId } from "@convex-dev/auth/server";

/** Only these emails may access the inbox. */
const OWNER_EMAILS = ["aarpatel2006a@gmail.com"];

/**
 * ─── Contact backend ─────────────────────────────────────────────────────────
 * Public flow:
 *   POST /contact  (HTTP action, browser → convex.site)
 *     1. CORS + method checks
 *     2. Payload size guard
 *     3. Honeypot (silently accepts spam submissions without storing)
 *     4. Server-side validation (zod) — the client is never trusted
 *     5. Rate limiting (per-email interval + per-IP window)
 *     6. Store record in `contacts` (privacy-preserving ipHash, userAgent)
 *     7. Fire notification email as an independent step
 *     8. Respond with a predictable JSON shape + proper HTTP status codes
 */

// --- Anti-spam tuning -------------------------------------------------------
const MAX_BODY_BYTES = 16_000;
const EMAIL_MIN_INTERVAL_MS = 60_000; // same email address: once per minute
const IP_WINDOW_MS = 10 * 60_000; // per-IP window: 10 minutes
const MAX_PER_IP_WINDOW = 6; // max submissions per IP per window
const IP_HASH_SALT = "ap-contact-v1:"; // constant salt keeps hashes one-way

const CONTACT_STATUS = {
  NEW: "new",
  READ: "read",
  ARCHIVED: "archived",
} as const;

const EMAIL_STATUS = {
  SENT: "sent",
  NOT_CONFIGURED: "not_configured",
  FAILED: "failed",
} as const;

// --- Response helpers --------------------------------------------------------
function json(body: unknown, status: number, extraHeaders?: HeadersInit) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      ...extraHeaders,
    },
  });
}

async function hashIp(request: Request): Promise<string | undefined> {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim();
  if (!ip) return undefined;
  try {
    const data = new TextEncoder().encode(`${IP_HASH_SALT}${ip}`);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return undefined;
  }
}

// --- Internal helpers (queries/mutations used by the HTTP action) -----------
export const hasRecentSubmission = query({
  args: { email: v.string(), since: v.number() },
  handler: async (ctx, { email, since }) => {
    const recent = await ctx.db
      .query("contacts")
      .withIndex("by_email_createdAt", (q) =>
        q.eq("email", email).gt("createdAt", since),
      )
      .first();
    return recent !== null;
  },
});

export const countRecentByIp = query({
  args: { ipHash: v.string(), since: v.number() },
  handler: async (ctx, { ipHash, since }) => {
    const rows = await ctx.db
      .query("contacts")
      .withIndex("by_ipHash_createdAt", (q) =>
        q.eq("ipHash", ipHash).gt("createdAt", since),
      )
      .collect();
    return rows.length;
  },
});

export const insertMessage = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    subject: v.string(),
    message: v.string(),
    ipHash: v.optional(v.string()),
    userAgent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("contacts", {
      ...args,
      status: CONTACT_STATUS.NEW,
      emailStatus: EMAIL_STATUS.NOT_CONFIGURED,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateEmailStatus = mutation({
  args: {
    id: v.id("contacts"),
    emailStatus: v.union(
      v.literal(EMAIL_STATUS.SENT),
      v.literal(EMAIL_STATUS.NOT_CONFIGURED),
      v.literal(EMAIL_STATUS.FAILED),
    ),
  },
  handler: async (ctx, { id, emailStatus }) => {
    await ctx.db.patch(id, { emailStatus, updatedAt: Date.now() });
  },
});

// --- Public HTTP action: POST /contact ---------------------------------------
export const handleContact = httpAction(async (ctx, request) => {
  // CORS preflight
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  if (request.method !== "POST") {
    return json(
      { error: "method_not_allowed", message: "Method not allowed." },
      405,
    );
  }

  // Payload size guard (reject oversized bodies before parsing)
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return json(
      { error: "payload_too_large", message: "Message is too large." },
      413,
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json(
      { error: "invalid_json", message: "Request body must be valid JSON." },
      400,
    );
  }

  // Honeypot — a hidden field bots tend to fill. Silently accept so bots
  // never learn they were caught; nothing is stored or emailed.
  const honeypot = typeof body.company === "string" ? body.company.trim() : "";
  if (honeypot.length > 0) {
    return json({ ok: true, status: "received" }, 200);
  }

  // Server-side validation (zod) — client is never trusted.
  const parsed = validateContactInput(body);
  if (!parsed.ok) {
    return json(
      {
        error: "validation",
        message: "Please review the highlighted fields.",
        fields: parsed.errors,
      },
      422,
    );
  }
  const { name, email, subject, message } = parsed.data;

  // Rate limiting — duplicate email within the interval.
  const now = Date.now();
  const recentEmail = await ctx.runQuery(api.contact.hasRecentSubmission, {
    email,
    since: now - EMAIL_MIN_INTERVAL_MS,
  });
  if (recentEmail) {
    return json(
      {
        error: "rate_limited",
        message: "A message from this email was submitted recently. Please wait a moment and try again.",
      },
      429,
    );
  }

  // Rate limiting — per-IP window.
  const ipHash = await hashIp(request);
  if (ipHash) {
    const recentByIp = await ctx.runQuery(api.contact.countRecentByIp, {
      ipHash,
      since: now - IP_WINDOW_MS,
    });
    if (recentByIp >= MAX_PER_IP_WINDOW) {
      return json(
        {
          error: "rate_limited",
          message: "Too many messages sent. Please try again later.",
        },
        429,
      );
    }
  }

  const userAgent = request.headers.get("user-agent")?.slice(0, 300);

  // Step 1 — store the message.
  const id = await ctx.runMutation(api.contact.insertMessage, {
    name,
    email,
    subject,
    message,
    ipHash,
    userAgent,
  });

  // Step 2 — notification email as an independent step. A failure here never
  // fails the submission: the message is already safely stored.
  let emailStatus: "sent" | "not_configured" | "failed" =
    EMAIL_STATUS.NOT_CONFIGURED;
  try {
    const result = await ctx.runAction(
      api.sendEmail.sendContactNotification,
      { name, email, subject, message },
    );
    emailStatus = result.status;
  } catch (error) {
    console.error("[contact] email notification failed:", error);
    emailStatus = EMAIL_STATUS.FAILED;
  }

  await ctx.runMutation(api.contact.updateEmailStatus, { id, emailStatus });

  return json(
    {
      ok: true,
      status: "received",
      id,
      email: emailStatus,
    },
    200,
  );
});

// --- Inbox queries/mutations (used by the protected dashboard) ---------------
export const listMessages = query({
  args: {},
  handler: async (ctx) => {
    // Server-side owner guard — only the site owner may list messages.
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated.");
    const user = await ctx.db.get(userId);
    if (!user?.email || !OWNER_EMAILS.includes(user.email)) {
      throw new Error("Unauthorized.");
    }

    return await ctx.db
      .query("contacts")
      .order("desc")
      .take(100);
  },
});

export const setMessageStatus = mutation({
  args: {
    id: v.id("contacts"),
    status: v.union(
      v.literal(CONTACT_STATUS.NEW),
      v.literal(CONTACT_STATUS.READ),
      v.literal(CONTACT_STATUS.ARCHIVED),
    ),
  },
  handler: async (ctx, { id, status }) => {
    // Server-side owner guard.
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated.");
    const user = await ctx.db.get(userId);
    if (!user?.email || !OWNER_EMAILS.includes(user.email)) {
      throw new Error("Unauthorized.");
    }

    await ctx.db.patch(id, { status, updatedAt: Date.now() });
  },
});
