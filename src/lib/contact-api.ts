import type { ContactInput } from "./validation";
import { getConvexSiteUrl } from "./convex-url";

export type ContactSubmitResult =
  | {
      ok: true;
      status: "received";
      id?: string;
      /** Independent outcome of the notification-email step. */
      email: "sent" | "not_configured" | "failed";
    }
  | {
      ok: false;
      error:
        | "validation"
        | "rate_limited"
        | "server"
        | "network"
        | "method_not_allowed"
        | "payload_too_large";
      message: string;
      fields?: Partial<Record<keyof ContactInput, string>>;
    };

const DEFAULT_TIMEOUT_MS = 15_000;

/**
 * POST /contact (Convex HTTP action).
 * The client never sees server secrets — only the JSON response.
 */
export async function submitContact(
  input: ContactInput,
  extra?: { honeypot?: string },
): Promise<ContactSubmitResult> {
  const url = getConvexSiteUrl();
  if (!url) {
    return {
      ok: false,
      error: "network",
      message: "Contact service is not configured yet.",
    };
  }

  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(
      () => controller.abort(),
      DEFAULT_TIMEOUT_MS,
    );

    const response = await fetch(`${url}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input,
        // honeypot — hidden field; bots fill it, humans never see it
        company: extra?.honeypot ?? "",
      }),
      signal: controller.signal,
    });

    window.clearTimeout(timeout);

    const data = (await response.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;

    if (response.ok) {
      return {
        ok: true,
        status: "received",
        id: typeof data.id === "string" ? data.id : undefined,
        email:
          data.email === "sent" ||
          data.email === "not_configured" ||
          data.email === "failed"
            ? data.email
            : "not_configured",
      };
    }

    const error =
      typeof data.error === "string" ? data.error : "server";
    const message =
      typeof data.message === "string"
        ? data.message
        : "Something went wrong. Please try again.";

    if (error === "validation") {
      return {
        ok: false,
        error: "validation",
        message,
        fields:
          typeof data.fields === "object" && data.fields !== null
            ? (data.fields as Partial<Record<keyof ContactInput, string>>)
            : undefined,
      };
    }
    if (error === "rate_limited") {
      return { ok: false, error: "rate_limited", message };
    }
    return { ok: false, error: "server", message };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return {
        ok: false,
        error: "network",
        message: "The request timed out. Please try again.",
      };
    }
    return {
      ok: false,
      error: "network",
      message: "Network error — please check your connection and try again.",
    };
  }
}
