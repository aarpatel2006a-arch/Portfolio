import { z } from "zod";

/**
 * Shared contact-form validation.
 * Used on the client for instant feedback and re-validated on the server
 * (the server is always the source of truth).
 */
export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMin: 5,
  emailMax: 254,
  subjectMin: 3,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 4000,
} as const;

const stringField = (message: string) => z.string(message);

export const contactSchema = z.object({
  name: stringField("Please enter your name.")
    .trim()
    .min(CONTACT_LIMITS.nameMin, "Please enter your name.")
    .max(CONTACT_LIMITS.nameMax, "Name is too long."),
  email: stringField("Please enter your email.")
    .trim()
    .toLowerCase()
    .min(CONTACT_LIMITS.emailMin, "Please enter your email.")
    .max(CONTACT_LIMITS.emailMax, "Email is too long.")
    .email("Please enter a valid email address."),
  subject: stringField("Please add a short subject.")
    .trim()
    .min(CONTACT_LIMITS.subjectMin, "Please add a short subject.")
    .max(CONTACT_LIMITS.subjectMax, "Subject is too long."),
  message: stringField("Please add a little more detail.")
    .trim()
    .min(CONTACT_LIMITS.messageMin, "Please add a little more detail.")
    .max(CONTACT_LIMITS.messageMax, "Message is too long."),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactFieldError = Partial<
  Record<keyof ContactInput, string>
>;

/** Validate a single field value, used by the form on change/blur. */
export function validateContactField<K extends keyof ContactInput>(
  field: K,
  value: string,
): string | undefined {
  const result = contactSchema.shape[field].safeParse(value);
  if (!result.success) {
    const issue = result.error.issues[0];
    return issue?.message;
  }
  return undefined;
}

export function validateContactInput(
  input: Record<string, unknown>,
): { ok: true; data: ContactInput } | { ok: false; errors: ContactFieldError } {
  const result = contactSchema.safeParse(input);
  if (!result.success) {
    const errors: ContactFieldError = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] as keyof ContactInput;
      if (key && !errors[key]) errors[key] = issue.message;
    }
    return { ok: false, errors };
  }
  return { ok: true, data: result.data };
}
