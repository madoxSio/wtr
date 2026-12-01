import { ValidationError } from "./errors.js";
import { isStatus } from "./order-status.js";
import type { Order, Status } from "./types.js";

export type CreateOrderInput = Pick<Order, "userId" | "productId" | "quantity">;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requirePositiveInteger(body: Record<string, unknown>, field: string): number {
  const value = body[field];
  if (value === undefined) throw new ValidationError(`Field "${field}" is required`);
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
    throw new ValidationError(`Field "${field}" must be a positive integer`);
  }
  return value;
}

export function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new ValidationError("Invalid id");
  return id;
}

export function parseCreateOrder(body: unknown): CreateOrderInput {
  if (!isRecord(body)) throw new ValidationError("Request body must be a JSON object");
  return {
    userId: requirePositiveInteger(body, "userId"),
    productId: requirePositiveInteger(body, "productId"),
    quantity: requirePositiveInteger(body, "quantity"),
  };
}

export function parseStatusUpdate(body: unknown): Status {
  if (!isRecord(body)) throw new ValidationError("Request body must be a JSON object");
  if (body.status === undefined) throw new ValidationError('Field "status" is required');
  if (!isStatus(body.status)) throw new ValidationError('Field "status" is invalid');
  return body.status;
}
