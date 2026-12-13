import { fail } from "../errors/appError.js";
import { errors } from "../constants/errors.js";

/**
 * Validate `{ body, params, query }` against a Zod schema and expose the
 * parsed (trimmed, coerced) values as `req.valid`.
 */
export const validate = (schema) => (req, _res, next) => {
  const parsed = schema.safeParse({
    body: req.body ?? {},
    params: req.params,
    query: req.query,
  });

  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => ({
      path: issue.path.slice(1).join("."),
      message: issue.message,
    }));
    return next(fail(errors.common.invalidRequest, { issues }));
  }

  req.valid = {
    body: parsed.data.body ?? {},
    params: parsed.data.params ?? {},
    query: parsed.data.query ?? {},
  };
  return next();
};
