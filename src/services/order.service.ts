import { ConflictError, NotFoundError } from "../domain/errors.js";
import type { CreateOrderInput } from "../domain/order-input.js";
import { canTransition } from "../domain/order-status.js";
import type { Order, Product, Status } from "../domain/types.js";
import { eventBus } from "../events/event-bus.js";
import { orderRepository } from "../repositories/order.repository.js";
import { productRepository } from "../repositories/product.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { Mutex } from "../utils/mutex.js";

const mutex = new Mutex();

async function getProduct(id: number): Promise<Product> {
  const product = await productRepository.findById(id);
  if (!product) throw new NotFoundError(`Product ${id} not found`);
  return product;
}

async function adjustStock(product: Product, delta: number): Promise<void> {
  const updated = await productRepository.save({ ...product, stock: product.stock + delta });
  eventBus.publish({ type: "stock.updated", product: updated });
}

export const orderService = {
  list(): Promise<Order[]> {
    return orderRepository.findAll();
  },

  async get(id: number): Promise<Order> {
    const order = await orderRepository.findById(id);
    if (!order) throw new NotFoundError(`Order ${id} not found`);
    return order;
  },

  create(input: CreateOrderInput): Promise<Order> {
    return mutex.run(async () => {
      if (!(await userRepository.findById(input.userId))) {
        throw new NotFoundError(`User ${input.userId} not found`);
      }

      const product = await getProduct(input.productId);
      if (product.stock < input.quantity) {
        throw new ConflictError(`Insufficient stock for product ${product.id}`);
      }

      const order = await orderRepository.save({
        id: await orderRepository.nextId(),
        ...input,
        status: "preparing",
        createdAt: new Date().toISOString(),
      });

      eventBus.publish({ type: "order.created", order });
      await adjustStock(product, -input.quantity);
      return order;
    });
  },

  updateStatus(id: number, status: Status): Promise<Order> {
    return mutex.run(async () => {
      const order = await this.get(id);
      if (!canTransition(order.status, status)) {
        throw new ConflictError(`Cannot change status from "${order.status}" to "${status}"`);
      }

      const updated = await orderRepository.save({ ...order, status });

      if (status === "cancelled") {
        eventBus.publish({ type: "order.cancelled", order: updated });
        await adjustStock(await getProduct(order.productId), order.quantity);
      } else {
        eventBus.publish({ type: "order.status", order: updated });
      }

      return updated;
    });
  },
};
