import jwt from "jsonwebtoken";
import { fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";
import { appConfig } from "../config/env.js";

export const requireAuth = (req, _res, next) => {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return next(fail(errors.auth.missingToken));

  try {
    req.userId = jwt.verify(token, appConfig.jwtSecret).sub;
    return next();
  } catch {
    return next(fail(errors.auth.invalidToken));
  }
};
