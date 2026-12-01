import type { Order, Product, User } from "../domain/types.js";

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
  sequences: { orders: number };
};
