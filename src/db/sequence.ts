import { db } from "./database.js";
import type { Schema } from "./schema.js";

export async function nextSequence(name: keyof Schema["sequences"]): Promise<number> {
  const path = `/sequences/${name}`;
  const id = (await db.getObjectDefault<number>(path, 0)) + 1;
  await db.push(path, id);
  return id;
}
