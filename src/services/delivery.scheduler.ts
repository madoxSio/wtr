import { config } from "../config.js";
import type { Delivery } from "../db/schema.js";
import { ConflictError } from "../domain/errors.js";
import type { Order } from "../domain/types.js";
import type { DomainEvent } from "../events/domain-events.js";
import { eventBus } from "../events/event-bus.js";
import { deliveryRepository } from "../repositories/delivery.repository.js";
import { orderService } from "./order.service.js";

const timers = new Map<Order["id"], NodeJS.Timeout>();

function arm(delivery: Delivery): void {
  const delay = Math.max(0, Date.parse(delivery.dueAt) - Date.now());
  timers.set(delivery.id, setTimeout(() => void deliver(delivery.id), delay));
}

async function clear(orderId: Order["id"]): Promise<void> {
  clearTimeout(timers.get(orderId));
  timers.delete(orderId);
  await deliveryRepository.remove(orderId);
}

async function deliver(orderId: Order["id"]): Promise<void> {
  try {
    await orderService.updateStatus(orderId, "delivered");
  } catch (error) {
    if (!(error instanceof ConflictError)) console.error(error);
    await clear(orderId);
  }
}

async function schedule(orderId: Order["id"]): Promise<void> {
  const delivery = await deliveryRepository.save({
    id: orderId,
    dueAt: new Date(Date.now() + config.deliveryDelayMs).toISOString(),
  });
  arm(delivery);
}

async function handle(event: DomainEvent): Promise<void> {
  if (event.type !== "order.status") return;
  if (event.order.status === "shipped") await schedule(event.order.id);
  if (event.order.status === "delivered") await clear(event.order.id);
}

export const deliveryScheduler = {
  async start(): Promise<void> {
    for (const delivery of await deliveryRepository.findAll()) arm(delivery);
    eventBus.subscribe((event) => {
      handle(event).catch((error: unknown) => console.error(error));
    });
  },
};
