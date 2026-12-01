import { nextSequence } from "../db/sequence.js";
import type { Order } from "../domain/types.js";
import { CollectionRepository } from "./collection.repository.js";

class OrderRepository extends CollectionRepository<Order> {
  constructor() {
    super("/orders");
  }

  nextId(): Promise<number> {
    return nextSequence("orders");
  }
}

export const orderRepository = new OrderRepository();
