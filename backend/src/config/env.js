import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const DEV_SECRET = "dev-only-secret-change-me";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(4000),
    MONGO_URI: z.string().default(""),
    JWT_SECRET: z.string().default(""),
    JWT_REFRESH_SECRET: z.string().default(""),
    ACCESS_TOKEN_TTL_MINUTES: z.coerce.number().int().positive().default(15),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(7),
    CORS_ORIGIN: z.string().default(""),
    COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),
    AUTH_RATE_LIMIT_PER_15_MIN: z.coerce.number().int().positive().default(20),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "production") return;
    for (const key of ["MONGO_URI", "JWT_SECRET", "JWT_REFRESH_SECRET"]) {
      if (!env[key]) {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: `${key} is required in production`,
        });
      }
    }
    if (!env.CORS_ORIGIN) {
      ctx.addIssue({
        code: "custom",
        path: ["CORS_ORIGIN"],
        message: "CORS_ORIGIN must list the allowed origins in production",
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid environment configuration:\n${issues}`);
}

const env = parsed.data;

const splitList = (value) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export const appConfig = Object.freeze({
  nodeEnv: env.NODE_ENV,
  isProduction: env.NODE_ENV === "production",
  isTest: env.NODE_ENV === "test",
  port: env.PORT,
  mongoUri: env.MONGO_URI,
  jwtSecret: env.JWT_SECRET || DEV_SECRET,
  jwtRefreshSecret: env.JWT_REFRESH_SECRET || `${DEV_SECRET}-refresh`,
  accessTokenTtlMinutes: env.ACCESS_TOKEN_TTL_MINUTES,
  refreshTokenTtlDays: env.REFRESH_TOKEN_TTL_DAYS,
  corsOrigins: splitList(env.CORS_ORIGIN),
  cookieSameSite: env.COOKIE_SAME_SITE,
  authRateLimit: env.AUTH_RATE_LIMIT_PER_15_MIN,
});
