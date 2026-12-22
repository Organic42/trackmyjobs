/** An expected, client-facing error (bad input, not found, unauthorised...). */
export class AppError extends Error {
  constructor(message, statusCode = 400, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}
