/**
 * An error the API knows how to report. Anything thrown that is not an
 * AppError is treated as unexpected and answered with a generic 500.
 */
export class AppError extends Error {
  constructor(status, message, details = undefined) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.details = details;
  }
}

/** Build an AppError from a `{ status, message }` constant. */
export const fail = ({ status, message }, details) => new AppError(status, message, details);
