import type { ErrorRequestHandler, RequestHandler } from "express";
import { ConflictError, NotFoundError, ValidationError } from "../domain/errors.js";

function isMalformedJson(error: unknown): boolean {
  return error instanceof SyntaxError && "body" in error;
}

function statusOf(error: unknown): number {
  if (error instanceof ValidationError) return 400;
  if (error instanceof NotFoundError) return 404;
  if (error instanceof ConflictError) return 409;
  return 500;
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Route not found" });
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (isMalformedJson(error)) {
    res.status(400).json({ error: "Malformed JSON body" });
    return;
  }

  const status = statusOf(error);
  if (status === 500) console.error(error);
  const message = status === 500 || !(error instanceof Error) ? "Internal server error" : error.message;
  res.status(status).json({ error: message });
};
