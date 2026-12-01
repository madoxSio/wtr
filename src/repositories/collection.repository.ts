import { db } from "../db/database.js";
import type { Collection } from "../db/schema.js";

export class CollectionRepository<T extends { id: number }> {
  constructor(private readonly path: string) {}

  async findAll(): Promise<T[]> {
    const items = await db.getObjectDefault<Collection<T>>(this.path, {});
    return Object.values(items).sort((a, b) => a.id - b.id);
  }

  async findById(id: number): Promise<T | undefined> {
    const itemPath = this.itemPath(id);
    if (!(await db.exists(itemPath))) return undefined;
    return db.getObject<T>(itemPath);
  }

  async save(item: T): Promise<T> {
    await db.push(this.itemPath(item.id), item, true);
    return item;
  }

  async remove(id: number): Promise<void> {
    const itemPath = this.itemPath(id);
    if (await db.exists(itemPath)) await db.delete(itemPath);
  }

  private itemPath(id: number): string {
    return `${this.path}/${id}`;
  }
}
