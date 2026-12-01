import { db } from "../db/database.js";
import type { Order } from "../domain/types.js";
import { CollectionRepository } from "./collection.repository.js";

class OrderRepository extends CollectionRepository<Order> {
  constructor() {
    super("/orders");
  }

  async nextId(): Promise<number> {
    const id = (await db.getObject<number>("/sequences/orders")) + 1;
    await db.push("/sequences/orders", id);
    return id;
  }
}

export const orderRepository = new OrderRepository();
