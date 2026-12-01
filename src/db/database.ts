import { Config, JsonDB } from "node-json-db";
import { config } from "../config.js";
import type { Collection, Schema } from "./schema.js";
import { seedProducts, seedUsers } from "./seed.js";

export const db = new JsonDB(new Config(config.dbPath, true, true, "/"));

function toCollection<T extends { id: number }>(items: T[]): Collection<T> {
  return Object.fromEntries(items.map((item) => [String(item.id), item]));
}

export async function initDatabase(): Promise<void> {
  if (await db.exists("/users")) return;

  const initial: Schema = {
    users: toCollection(seedUsers),
    products: toCollection(seedProducts),
    orders: {},
    deliveries: {},
    events: {},
    sequences: { orders: 0, events: 0 },
  };

  await db.push("/", initial);
}
