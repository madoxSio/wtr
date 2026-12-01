import type { Order, Product, User } from "../domain/types.js";
import type { StoredEvent } from "../events/domain-events.js";

export type Collection<T> = Record<string, T>;

export type Delivery = {
  id: Order["id"];
  dueAt: string;
};

export type Schema = {
  users: Collection<User>;
  products: Collection<Product>;
  orders: Collection<Order>;
  deliveries: Collection<Delivery>;
  events: Collection<StoredEvent>;
  sequences: { orders: number; events: number };
};
