import mongoose from "mongoose";
import { AppError, fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";
import { appConfig } from "../config/env.js";

/** Turn known library errors into AppErrors; everything else is a 500. */
const normalize = (err) => {
  if (err instanceof AppError) return err;
  if (err instanceof mongoose.Error.CastError) return fail(errors.common.invalidId);
  if (err instanceof mongoose.Error.ValidationError) {
    const issues = Object.values(err.errors).map((issue) => ({
      path: issue.path,
      message: issue.message,
    }));
    return fail(errors.common.invalidRequest, { issues });
  }
  if (err?.code === 11000) return fail(errors.common.conflict);
  if (err?.type === "entity.parse.failed") return fail(errors.common.invalidRequest);
  if (err?.type === "entity.too.large") {
    return new AppError(413, "Request body is too large");
  }
  return null;
};

export const notFoundHandler = (_req, _res, next) => next(fail(errors.common.notFound));

export const errorHandler = (err, req, res, _next) => {
  const known = normalize(err);
  if (!known) {
    console.error(`[${req.method} ${req.originalUrl}]`, err);
  }
  const error = known ?? fail(errors.common.internal);
  res.status(error.status).json({
    error: {
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
      ...(!known && !appConfig.isProduction ? { cause: String(err?.message ?? err) } : {}),
    },
  });
};
