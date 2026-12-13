import { z } from "zod";

/**
 * Public, build-time configuration. Next inlines NEXT_PUBLIC_* values, so
 * each one is read by its full name (a dynamic lookup would come back empty).
 */
const schema = z.object({
  apiUrl: z.url().default("http://localhost:4000"),
  siteUrl: z.url().default("http://localhost:3000"),
  repoUrl: z.url().default("https://github.com/rizonkumar/habitflow"),
});

const parsed = schema.safeParse({
  apiUrl: process.env.NEXT_PUBLIC_API_URL || undefined,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  repoUrl: process.env.NEXT_PUBLIC_REPO_URL || undefined,
});

if (!parsed.success) {
  throw new Error(
    `Invalid public environment: ${parsed.error.issues
      .map((issue) => `${issue.path.join(".")} ${issue.message}`)
      .join(", ")}`,
  );
}

export const env = parsed.data;
