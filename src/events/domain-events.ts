import type { Order, Product } from "../domain/types.js";

export type OrderEventType = "order.created" | "order.status" | "order.cancelled";

export type OrderEvent = {
  type: OrderEventType;
  order: Order;
};

export type StockEvent = {
  type: "stock.updated";
  product: Product;
};

export type DomainEvent = OrderEvent | StockEvent;

export type StoredEvent = DomainEvent & { id: number };

export function isOrderEvent(event: DomainEvent): event is OrderEvent {
  return event.type !== "stock.updated";
}
