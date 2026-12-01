import type { Order, Product, User } from "../domain/types.js";

export type Collection<T> = Record<string, T>;

export type Schema = {
  users: Collection<User>;
  products: Collection<Product>;
  orders: Collection<Order>;
  sequences: { orders: number };
};
