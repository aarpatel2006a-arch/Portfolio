import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    /**
     * Contact form messages submitted through the public contact form.
     * Each message is stored server-side (with privacy-preserving metadata)
     * and triggers a notification email to the site owner.
     */
    contacts: defineTable({
      name: v.string(),
      email: v.string(),
      subject: v.string(),
      message: v.string(),
      // workflow state: new -> read -> archived
      status: v.union(
        v.literal("new"),
        v.literal("read"),
        v.literal("archived"),
      ),
      // privacy-preserving: SHA-256 hash of the submitter IP (salted).
      ipHash: v.optional(v.string()),
      userAgent: v.optional(v.string()),
      // independent outcome of the email notification step.
      emailStatus: v.optional(
        v.union(
          v.literal("sent"),
          v.literal("not_configured"),
          v.literal("failed"),
        ),
      ),
      createdAt: v.number(),
      updatedAt: v.number(),
    })
      .index("by_createdAt", ["createdAt"])
      // used for email-based rate limiting (duplicate submissions)
      .index("by_email_createdAt", ["email", "createdAt"])
      // used for IP-based rate limiting
      .index("by_ipHash_createdAt", ["ipHash", "createdAt"]),

    /**
     * Case-study architecture for future portfolio projects.
     * Kept empty in Version 1 — no project has been published yet.
     */
    projects: defineTable({
      slug: v.string(),
      title: v.string(),
      category: v.string(),
      year: v.string(),
      shortDescription: v.string(),
      context: v.optional(v.string()),
      businessProblem: v.optional(v.string()),
      research: v.optional(v.string()),
      analysis: v.optional(v.string()),
      approach: v.optional(v.string()),
      solution: v.optional(v.string()),
      outcome: v.optional(v.string()),
      learnings: v.optional(v.string()),
      tools: v.optional(v.array(v.string())),
      coverImage: v.optional(v.string()),
      gallery: v.optional(v.array(v.string())),
      liveDemoUrl: v.optional(v.string()),
      githubUrl: v.optional(v.string()),
      caseStudyUrl: v.optional(v.string()),
      featured: v.boolean(),
      published: v.boolean(),
      createdAt: v.number(),
      updatedAt: v.number(),
    }).index("by_slug", ["slug"]),

    /**
     * Credentials (programs / simulations / formal credentials).
     * Populated from verified data — see src/data/credentials.ts.
     */
    credentials: defineTable({
      title: v.string(),
      provider: v.string(),
      type: v.string(),
      description: v.optional(v.string()),
      date: v.optional(v.string()),
      credentialUrl: v.optional(v.string()),
      verificationUrl: v.optional(v.string()),
      image: v.optional(v.string()),
      featured: v.boolean(),
      createdAt: v.number(),
      updatedAt: v.number(),
    }),

    /**
     * Generic key/value settings store for future CMS/CMS-driven content.
     */
    siteSettings: defineTable({
      key: v.string(),
      value: v.string(),
      updatedAt: v.number(),
    }).index("by_key", ["key"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;
